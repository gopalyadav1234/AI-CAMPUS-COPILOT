
import { useEffect, useRef, useState } from "react";

import socket, {
  connectSocket,
  joinRoom,
  leaveRoom,
  disconnectSocket
} from "../Services/StudyRoomService";

function StudyRoom() {
  const [roomId, setRoomId] = useState("");
  const [userName, setUserName] = useState(
    localStorage.getItem("name") || "Student"
  );

  const [meetingStarted, setMeetingStarted] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(false);
  const [sharingScreen, setSharingScreen] = useState(false);
  const [error, setError] = useState("");
  const [remoteStreams, setRemoteStreams] = useState({});
  const [messages, setMessages] = useState([]);
  const [chatMessage, setChatMessage] = useState("");
  const [participants, setParticipants] = useState([]);

  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const peerConnections = useRef({});
  const pendingCandidates = useRef({});
  const remoteVideoRefs = useRef({});

  // Peer connection ka video sender find karna
  const getVideoSender = (peer) => {
    const videoTransceiver = peer
      .getTransceivers()
      .find(
        (transceiver) =>
          transceiver.receiver.track.kind === "video"
      );

    return videoTransceiver?.sender || null;
  };

  // Local video preview show karna
  useEffect(() => {
    if (localVideoRef.current) {
      const stream =
        screenStreamRef.current || localStreamRef.current;

      localVideoRef.current.srcObject = stream || null;

      if (stream) {
        localVideoRef.current.play().catch((error) => {
          console.log("Local video play error:", error);
        });
      }
    }
  }, [meetingStarted, sharingScreen]);

  // Remote videos show karna
  useEffect(() => {
    Object.entries(remoteStreams).forEach(([id, stream]) => {
      const video = remoteVideoRefs.current[id];

      if (video && video.srcObject !== stream) {
        video.srcObject = stream;

        video.play().catch((error) => {
          if (error.name !== "AbortError") {
            console.log("Remote video play error:", error);
          }
        });
      }
    });
  }, [remoteStreams]);

  // WebRTC connection create karna
  const createPeerConnection = (targetId) => {
    if (peerConnections.current[targetId]) {
      return peerConnections.current[targetId];
    }

    const peer = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" }
      ]
    });

    // Video transceiver pehle se add karna.
    // Isse baad mein camera ON karne par naya offer zaroori nahi hoga.
    const videoTransceiver = peer.addTransceiver("video", {
      direction: "sendrecv"
    });

    // Available video track attach karna
    const videoTrack =
      localStreamRef.current?.getVideoTracks()[0];

    if (videoTrack) {
      videoTransceiver.sender.replaceTrack(videoTrack);
    }

    // Available audio tracks attach karna
    localStreamRef.current?.getAudioTracks().forEach((track) => {
      peer.addTrack(track, localStreamRef.current);
    });

    // Remote video aur audio receive karna
    peer.ontrack = (event) => {
      let stream = event.streams[0];

      if (!stream) {
        stream = new MediaStream([event.track]);
      }

      setRemoteStreams((previous) => ({
        ...previous,
        [targetId]: stream
      }));
    };

    // ICE candidate send karna
    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("ice-candidate", {
          targetId,
          candidate: event.candidate
        });
      }
    };

    peer.onconnectionstatechange = () => {
      console.log(
        "Peer connection state:",
        targetId,
        peer.connectionState
      );
    };

    peerConnections.current[targetId] = peer;

    return peer;
  };

  // Offer send karna
  const sendOffer = async (targetId) => {
    try {
      const peer = createPeerConnection(targetId);

      const offer = await peer.createOffer();

      await peer.setLocalDescription(offer);

      socket.emit("webrtc-offer", {
        targetId,
        offer
      });
    } catch (error) {
      console.error("Offer error:", error);
    }
  };

  // Meeting start ya join karna
  const startMeeting = async (id) => {
    try {
      setError("");

      if (!id.trim()) {
        setError("Please enter a meeting ID");
        return;
      }

      if (!userName.trim()) {
        setError("Please enter your name");
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Your browser does not support camera access."
        );
      }

      let stream = null;
      let mediaMessage = "";

      // Camera aur microphone dono start karne ki koshish
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
      } catch (mediaError) {
        console.error(
          "Camera and microphone error:",
          mediaError
        );

        // Sirf camera try karna
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
          });

          mediaMessage =
            "Microphone unavailable. Meeting started with video only.";
        } catch (videoError) {
          console.error("Camera only error:", videoError);

          // Sirf microphone try karna
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: false,
              audio: true
            });

            mediaMessage =
              "Camera unavailable. Meeting started with audio only.";
          } catch (audioError) {
            console.error("Audio only error:", audioError);

            stream = new MediaStream();

            mediaMessage =
              "Camera and microphone unavailable. You joined without audio/video.";
          }
        }
      }

      localStreamRef.current = stream;

      setCameraOn(stream.getVideoTracks().length > 0);
      setMicOn(stream.getAudioTracks().length > 0);

      if (mediaMessage) {
        setError(mediaMessage);
      }

      // Purane socket listeners remove karna
      socket.off("user-joined");
      socket.off("room-users");
      socket.off("room-full");
      socket.off("webrtc-offer");
      socket.off("webrtc-answer");
      socket.off("ice-candidate");
      socket.off("user-left");
      socket.off("receive-message");
      socket.off("message-deleted-for-me");
      socket.off("message-deleted-for-everyone");

      // Room users receive karna
      socket.on("room-users", (users) => {
        setParticipants((previous) => {
          const allUsers = [
            {
              socketId: socket.id,
              userName
            },
            ...(Array.isArray(users) ? users : [])
          ];

          return allUsers.filter(
            (participant, index, array) =>
              array.findIndex(
                (item) =>
                  item.socketId === participant.socketId
              ) === index
          );
        });
      });

      // Naya student join hone par
      socket.on("user-joined", ({ socketId, userName: joinedName }) => {
        setParticipants((previous) => {
          const alreadyExists = previous.some(
            (participant) =>
              participant.socketId === socketId
          );

          if (alreadyExists) return previous;

          return [
            ...previous,
            {
              socketId,
              userName: joinedName || "Student"
            }
          ];
        });

        sendOffer(socketId);
      });

      // Room full hone par
      socket.on("room-full", () => {
        setError(
          "Meeting room is full. Maximum 5 students allowed."
        );
        stopMeeting();
      });

      // Offer receive karna
      socket.on("webrtc-offer", async ({ senderId, offer }) => {
        try {
          const peer = createPeerConnection(senderId);

          await peer.setRemoteDescription(
            new RTCSessionDescription(offer)
          );

          const candidates =
            pendingCandidates.current[senderId] || [];

          for (const candidate of candidates) {
            await peer.addIceCandidate(
              new RTCIceCandidate(candidate)
            );
          }

          pendingCandidates.current[senderId] = [];

          const answer = await peer.createAnswer();

          await peer.setLocalDescription(answer);

          socket.emit("webrtc-answer", {
            targetId: senderId,
            answer
          });
        } catch (error) {
          console.error("Offer receive error:", error);
        }
      });

      // Answer receive karna
      socket.on("webrtc-answer", async ({ senderId, answer }) => {
        try {
          const peer = peerConnections.current[senderId];

          if (!peer) return;

          await peer.setRemoteDescription(
            new RTCSessionDescription(answer)
          );

          const candidates =
            pendingCandidates.current[senderId] || [];

          for (const candidate of candidates) {
            await peer.addIceCandidate(
              new RTCIceCandidate(candidate)
            );
          }

          pendingCandidates.current[senderId] = [];
        } catch (error) {
          console.error("Answer receive error:", error);
        }
      });

      // ICE candidates receive karna
      socket.on("ice-candidate", async ({ senderId, candidate }) => {
        try {
          const peer = peerConnections.current[senderId];

          if (peer && peer.remoteDescription) {
            await peer.addIceCandidate(
              new RTCIceCandidate(candidate)
            );
          } else {
            if (!pendingCandidates.current[senderId]) {
              pendingCandidates.current[senderId] = [];
            }

            pendingCandidates.current[senderId].push(candidate);
          }
        } catch (error) {
          console.error("ICE candidate error:", error);
        }
      });

      // Student leave karne par
      socket.on("user-left", ({ socketId }) => {
        peerConnections.current[socketId]?.close();

        delete peerConnections.current[socketId];
        delete pendingCandidates.current[socketId];

        setRemoteStreams((previous) => {
          const updated = { ...previous };
          delete updated[socketId];
          return updated;
        });

        setParticipants((previous) =>
          previous.filter(
            (participant) =>
              participant.socketId !== socketId
          )
        );
      });

      // Chat messages receive karna
      socket.on("receive-message", (data) => {
        setMessages((previous) => [...previous, data]);
      });

      // Delete for me
      socket.on("message-deleted-for-me", ({ messageId }) => {
        setMessages((previous) =>
          previous.filter(
            (message) => message.id !== messageId
          )
        );
      });

      // Delete for everyone
      socket.on("message-deleted-for-everyone", ({ messageId }) => {
        setMessages((previous) =>
          previous.filter(
            (message) => message.id !== messageId
          )
        );
      });

      // Room join karna
      const enterRoom = () => {
        setParticipants([
          {
            socketId: socket.id,
            userName
          }
        ]);

        joinRoom(id.trim(), userName);

        setRoomId(id.trim());
        setMeetingStarted(true);
      };

      if (socket.connected) {
        enterRoom();
      } else {
        socket.once("connect", enterRoom);

        socket.once("connect_error", (socketError) => {
          console.error(
            "Socket connection error:",
            socketError
          );

          setError("Server connection failed. Please try again.");

          localStreamRef.current?.getTracks().forEach((track) => {
            track.stop();
          });

          localStreamRef.current = null;
        });

        connectSocket();
      }
    } catch (error) {
      console.error("Meeting error:", error);

      if (error.name === "NotReadableError") {
        setError(
          "Camera or microphone is already in use. Close other apps and try again."
        );
      } else if (error.name === "NotAllowedError") {
        setError(
          "Camera and microphone permission denied. Please allow access."
        );
      } else if (error.name === "NotFoundError") {
        setError(
          "Camera or microphone not found. Please connect your device."
        );
      } else {
        setError(
          error.message || "Unable to start meeting. Please try again."
        );
      }

      localStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });

      localStreamRef.current = null;
    }
  };

  // Nayi meeting create karna
  const createMeeting = () => {
    const newRoomId =
      "ROOM-" +
      Math.random().toString(36).substring(2, 8).toUpperCase();

    setRoomId(newRoomId);
    startMeeting(newRoomId);
  };

  // Camera ON ya OFF karna
  const toggleCamera = async () => {
    try {
      let cameraTrack =
        localStreamRef.current?.getVideoTracks()[0];

      // Agar camera track pehle se available hai
      if (cameraTrack && cameraTrack.readyState === "live") {
        cameraTrack.enabled = !cameraTrack.enabled;

        setCameraOn(cameraTrack.enabled);
        setError("");
        return;
      }

      // Naya camera track start karna
      const cameraStream =
        await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false
        });

      cameraTrack = cameraStream.getVideoTracks()[0];

      if (!localStreamRef.current) {
        localStreamRef.current = new MediaStream();
      }

      localStreamRef.current.addTrack(cameraTrack);

      // Har connected student ke video sender par track lagana
      const replacePromises = Object.values(
        peerConnections.current
      ).map(async (peer) => {
        const sender = getVideoSender(peer);

        if (sender) {
          await sender.replaceTrack(cameraTrack);
        }
      });

      await Promise.all(replacePromises);

      // Local preview update karna
      if (localVideoRef.current) {
        localVideoRef.current.srcObject =
          localStreamRef.current;

        localVideoRef.current.play().catch((error) => {
          console.log("Local camera preview error:", error);
        });
      }

      setCameraOn(true);
      setError("");
    } catch (error) {
      console.error("Camera start error:", error);

      if (error.name === "NotReadableError") {
        setError(
          "Camera is being used by another application or browser. Close the other camera session and try again."
        );
      } else if (error.name === "NotAllowedError") {
        setError(
          "Please allow camera permission in your browser."
        );
      } else {
        setError(
          error.message || "Unable to start camera."
        );
      }
    }
  };

  // Microphone mute ya unmute karna
  const toggleMic = () => {
    const audioTrack =
      localStreamRef.current?.getAudioTracks()[0];

    if (!audioTrack || audioTrack.readyState !== "live") {
      setError("Microphone is not available on this device.");
      return;
    }

    audioTrack.enabled = !audioTrack.enabled;

    setMicOn(audioTrack.enabled);
    setError("");
  };

  // Screen sharing start karna
  const startScreenShare = async () => {
    try {
      const screenStream =
        await navigator.mediaDevices.getDisplayMedia({
          video: true
        });

      screenStreamRef.current = screenStream;

      const screenTrack = screenStream.getVideoTracks()[0];

      // Screen track sabhi students ko bhejna
      const replacePromises = Object.values(
        peerConnections.current
      ).map(async (peer) => {
        const sender = getVideoSender(peer);

        if (sender) {
          await sender.replaceTrack(screenTrack);
        }
      });

      await Promise.all(replacePromises);

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = screenStream;
      }

      setSharingScreen(true);
      setError("");

      screenTrack.onended = stopScreenShare;
    } catch (error) {
      console.error("Screen sharing error:", error);

      setError("Screen sharing could not be started.");
    }
  };

  // Screen sharing stop karke camera restore karna
  const stopScreenShare = async () => {
    const cameraTrack =
      localStreamRef.current?.getVideoTracks()[0];

    const replacePromises = Object.values(
      peerConnections.current
    ).map(async (peer) => {
      const sender = getVideoSender(peer);

      if (sender) {
        await sender.replaceTrack(
          cameraTrack &&
          cameraTrack.readyState === "live"
            ? cameraTrack
            : null
        );
      }
    });

    await Promise.allSettled(replacePromises);

    screenStreamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    screenStreamRef.current = null;

    if (localVideoRef.current) {
      localVideoRef.current.srcObject =
        localStreamRef.current;
    }

    setSharingScreen(false);
  };

  // Chat message send karna
  const sendMessage = (event) => {
    event.preventDefault();

    if (!chatMessage.trim()) return;

    socket.emit("send-message", {
      roomId,
      userName,
      message: chatMessage
    });

    setChatMessage("");
  };

  // Message sirf apni chat se delete karna
  const deleteForMe = (messageId) => {
    socket.emit("delete-for-me", {
      messageId
    });
  };

  // Message sabhi ki chat se delete karna
  const deleteForEveryone = (messageId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this message for everyone?"
    );

    if (!confirmDelete) return;

    socket.emit("delete-for-everyone", {
      roomId,
      messageId
    });
  };

  // Meeting leave karna
  const stopMeeting = () => {
    screenStreamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    localStreamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    Object.values(peerConnections.current).forEach((peer) => {
      peer.close();
    });

    peerConnections.current = {};
    pendingCandidates.current = {};

    localStreamRef.current = null;
    screenStreamRef.current = null;

    leaveRoom();

    socket.off("user-joined");
    socket.off("room-users");
    socket.off("room-full");
    socket.off("webrtc-offer");
    socket.off("webrtc-answer");
    socket.off("ice-candidate");
    socket.off("user-left");
    socket.off("receive-message");
    socket.off("message-deleted-for-me");
    socket.off("message-deleted-for-everyone");

    disconnectSocket();

    setRemoteStreams({});
    setParticipants([]);
    setMessages([]);
    setChatMessage("");
    setMeetingStarted(false);
    setSharingScreen(false);
    setCameraOn(false);
    setMicOn(false);
  };

  // Component close hone par cleanup karna
  useEffect(() => {
    return () => {
      screenStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });

      localStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });

      Object.values(peerConnections.current).forEach((peer) => {
        peer.close();
      });

      socket.off("user-joined");
      socket.off("room-users");
      socket.off("room-full");
      socket.off("webrtc-offer");
      socket.off("webrtc-answer");
      socket.off("ice-candidate");
      socket.off("user-left");
      socket.off("receive-message");
      socket.off("message-deleted-for-me");
      socket.off("message-deleted-for-everyone");

      if (socket.connected) {
        leaveRoom();
        disconnectSocket();
      }
    };
  }, []);

  return (
    <div className="study-room-page">
      <h1>Study Room</h1>

      <p className="study-room-description">
        Connect with your friends and study together.
      </p>

      {!meetingStarted ? (
        <div className="study-room-card">
          <h2>Create a Meeting</h2>

          <input
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Enter your name"
          />

          <button onClick={createMeeting}>
            Create Meeting
          </button>

          <hr />

          <h2>Join a Meeting</h2>

          <input
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            placeholder="Enter Meeting ID"
          />

          <button onClick={() => startMeeting(roomId)}>
            Join Meeting
          </button>

          {error && (
            <p className="study-room-error">{error}</p>
          )}
        </div>
      ) : (
        <div className="meeting-content">
          <h3>Meeting ID: {roomId}</h3>

          <p className="meeting-status">
            Meeting connected
          </p>

          <div className="study-participants">
            <h2>
              Participants ({participants.length}/5)
            </h2>

            <div className="participants-list">
              {participants.map((participant) => (
                <div
                  className="participant-item"
                  key={participant.socketId}
                >
                  <span className="participant-avatar">
                    {participant.userName?.charAt(0).toUpperCase() || "S"}
                  </span>

                  <span>{participant.userName}</span>

                  {participant.socketId === socket.id && (
                    <small>You</small>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="video-grid">
            <div className="video-card">
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
              />

              <p>You ({userName})</p>
            </div>

            {Object.entries(remoteStreams).map(([id, stream]) => (
              <div key={id} className="video-card">
                <video
                  ref={(element) => {
                    remoteVideoRefs.current[id] = element;

                    if (element && stream && element.srcObject !== stream) {
                      element.srcObject = stream;
                    }
                  }}
                  autoPlay
                  playsInline
                />

                <p>
                  {participants.find(
                    (participant) => participant.socketId === id
                  )?.userName || "Participant"}
                </p>
              </div>
            ))}
          </div>

          <div className="meeting-controls">
            <button onClick={toggleMic}>
              {micOn ? "Mute Mic" : "Unmute Mic"}
            </button>

            <button onClick={toggleCamera}>
              {cameraOn ? "Turn Camera Off" : "Turn Camera On"}
            </button>

            <button
              onClick={
                sharingScreen ? stopScreenShare : startScreenShare
              }
            >
              {sharingScreen ? "Stop Sharing" : "Share Screen"}
            </button>

            <button
              className="leave-meeting-btn"
              onClick={stopMeeting}
            >
              Leave Meeting
            </button>
          </div>

          <div className="study-chat">
            <h2>Live Chat</h2>

            <div className="study-chat-messages">
              {messages.length === 0 ? (
                <p className="study-chat-empty">
                  No messages yet. Start chatting!
                </p>
              ) : (
                messages.map((message) => (
                  <div
                    className="study-chat-message"
                    key={message.id}
                  >
                    <div className="study-chat-message-header">
                      <strong>{message.userName}</strong>
                      <small>{message.time}</small>
                    </div>

                    <p>{message.message}</p>

                    <div className="study-chat-delete-actions">
                      <button
                        type="button"
                        onClick={() => deleteForMe(message.id)}
                      >
                        Delete for Me
                      </button>

                      {message.senderId === socket.id && (
                        <button
                          type="button"
                          className="delete-everyone-btn"
                          onClick={() =>
                            deleteForEveryone(message.id)
                          }
                        >
                          Delete for Everyone
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <form
              className="study-chat-form"
              onSubmit={sendMessage}
            >
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Type your message..."
              />

              <button type="submit">
                Send
              </button>
            </form>
          </div>

          {error && (
            <p className="study-room-error">{error}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default StudyRoom;
