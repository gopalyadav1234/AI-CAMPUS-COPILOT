
import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Quiz from "../models/Quiz.js";

dotenv.config();

const questionStyles = [
  (q) => q,
  (q) => `Choose the correct answer: ${q}`,
  (q) => `Select the best answer: ${q}`,
  (q) => `Which option correctly answers this question? ${q}`,
  (q) => `Identify the correct option: ${q}`
];

// Format: difficulty, question, correct answer, wrong option 1, wrong option 2, wrong option 3
const banks = {
  DSA: [
    ["Easy", "Which data structure follows LIFO?", "Stack", "Queue", "Array", "Tree"],
    ["Easy", "Which data structure follows FIFO?", "Queue", "Stack", "Tree", "Graph"],
    ["Easy", "Which data structure stores elements in indexed positions?", "Array", "Stack", "Queue", "Graph"],
    ["Easy", "Which operation adds an element to a stack?", "Push", "Pop", "Dequeue", "Search"],
    ["Easy", "Which operation removes the top element from a stack?", "Pop", "Push", "Enqueue", "Insert"],
    ["Easy", "Which data structure uses nodes connected by links?", "Linked List", "Array", "Stack", "Heap"],
    ["Easy", "Which traversal visits the root before its children?", "Preorder", "Inorder", "Postorder", "Level order"],
    ["Medium", "What is the average time complexity of binary search?", "O(log n)", "O(n)", "O(n²)", "O(1)"],
    ["Medium", "Which sorting algorithm repeatedly selects the smallest element?", "Selection Sort", "Merge Sort", "Quick Sort", "Heap Sort"],
    ["Medium", "Which data structure is used in BFS?", "Queue", "Stack", "Heap", "Hash Table"],
    ["Medium", "Which data structure is commonly used in DFS?", "Stack", "Queue", "Array only", "Priority Queue"],
    ["Medium", "What is the average search time in a hash table?", "O(1)", "O(n)", "O(log n)", "O(n²)"],
    ["Medium", "Which algorithm uses divide and conquer?", "Merge Sort", "Bubble Sort", "Linear Search", "Selection Sort"],
    ["Medium", "Which data structure is used to implement a priority queue efficiently?", "Heap", "Stack", "Linked List only", "Array only"],
    ["Hard", "What is the worst-case time complexity of Quick Sort?", "O(n²)", "O(n log n)", "O(log n)", "O(1)"],
    ["Hard", "Which algorithm finds the shortest paths from a source in a graph with non-negative weights?", "Dijkstra's Algorithm", "Prim's Algorithm", "Kruskal's Algorithm", "DFS"],
    ["Hard", "Which algorithm is commonly used to find a minimum spanning tree?", "Kruskal's Algorithm", "Binary Search", "BFS", "KMP"],
    ["Hard", "What is the time complexity of building a binary heap?", "O(n)", "O(n log n)", "O(log n)", "O(n²)"],
    ["Hard", "Which technique is used by the KMP string matching algorithm?", "Prefix function", "Greedy selection", "Binary partition", "Heap ordering"],
    ["Hard", "Which data structure is commonly used for union-find operations?", "Disjoint Set", "Stack", "Queue", "Binary Search Tree"]
  ],

  DBMS: [
    ["Easy", "What does DBMS stand for?", "Database Management System", "Data Basic Management System", "Digital Base Management System", "Database Machine System"],
    ["Easy", "Which key uniquely identifies each row in a table?", "Primary Key", "Foreign Key", "Composite Key", "Secondary Key"],
    ["Easy", "Which SQL command retrieves data from a table?", "SELECT", "INSERT", "UPDATE", "DELETE"],
    ["Easy", "Which SQL command adds a new row?", "INSERT", "SELECT", "DROP", "ALTER"],
    ["Easy", "Which SQL command removes selected rows from a table?", "DELETE", "CREATE", "SELECT", "GRANT"],
    ["Easy", "Which key connects two related tables?", "Foreign Key", "Primary Key", "Candidate Key", "Super Key"],
    ["Easy", "Which SQL clause filters rows?", "WHERE", "ORDER BY", "GROUP BY", "JOIN"],
    ["Medium", "Which normal form removes partial dependency?", "2NF", "1NF", "3NF", "4NF"],
    ["Medium", "Which normal form removes transitive dependency?", "3NF", "1NF", "2NF", "5NF"],
    ["Medium", "Which SQL function counts rows?", "COUNT()", "SUM()", "AVG()", "MAX()"],
    ["Medium", "Which JOIN returns only matching rows from both tables?", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN"],
    ["Medium", "Which command changes the structure of an existing table?", "ALTER", "UPDATE", "INSERT", "SELECT"],
    ["Medium", "Which ACID property ensures a transaction is all-or-nothing?", "Atomicity", "Consistency", "Isolation", "Durability"],
    ["Medium", "Which SQL clause groups rows with the same values?", "GROUP BY", "ORDER BY", "WHERE", "DISTINCT"],
    ["Hard", "Which normal form deals with multivalued dependencies?", "4NF", "2NF", "3NF", "1NF"],
    ["Hard", "Which schedule is equivalent to a serial schedule?", "Serializable Schedule", "Deadlock Schedule", "Temporary Schedule", "Partial Schedule"],
    ["Hard", "Which concurrency control method uses read and write locks?", "Two-Phase Locking", "Indexing", "Normalization", "Hashing"],
    ["Hard", "Which recovery technique uses a log to restore database consistency?", "Write-Ahead Logging", "Sorting", "Clustering", "Partitioning"],
    ["Hard", "What does a candidate key represent?", "A minimal super key", "A foreign key", "A duplicate key", "A nullable key"],
    ["Hard", "Which dependency is removed by 5NF?", "Join Dependency", "Partial Dependency", "Transitive Dependency", "Functional Dependency"]
  ],

  JavaScript: [
    ["Easy", "Which keyword declares a variable that can be reassigned?", "let", "const", "static", "final"],
    ["Easy", "Which keyword declares a constant variable?", "const", "var", "let", "define"],
    ["Easy", "Which symbol is used for strict equality?", "===", "=", "==", "!="],
    ["Easy", "Which method adds an element to the end of an array?", "push()", "pop()", "shift()", "slice()"],
    ["Easy", "Which method removes the last element of an array?", "pop()", "push()", "unshift()", "map()"],
    ["Easy", "Which function converts a JSON string into a JavaScript object?", "JSON.parse()", "JSON.stringify()", "JSON.object()", "JSON.convert()"],
    ["Easy", "Which statement is used to handle errors?", "try...catch", "if...else", "for...of", "switch"],
    ["Medium", "Which method creates a new array by transforming each element?", "map()", "filter()", "find()", "push()"],
    ["Medium", "Which method returns a new array containing matching elements?", "filter()", "map()", "reduce()", "pop()"],
    ["Medium", "What does the spread operator look like?", "...", "=>", "??", "::"],
    ["Medium", "Which method converts an array into a single value?", "reduce()", "map()", "filter()", "sort()"],
    ["Medium", "What does DOM stand for?", "Document Object Model", "Data Object Method", "Document Oriented Module", "Digital Output Model"],
    ["Medium", "Which method selects an element using a CSS selector?", "querySelector()", "getElement()", "selectCSS()", "findElement()"],
    ["Medium", "What does Promise.all() do?", "Waits for all promises to settle successfully or rejects on the first rejection", "Runs only one promise", "Converts promises into callbacks", "Cancels all promises"],
    ["Hard", "What is a closure in JavaScript?", "A function retaining access to its lexical scope", "A function without parameters", "A loop that never ends", "An object constructor"],
    ["Hard", "Which queue is used by the event loop for promise callbacks?", "Microtask Queue", "Call Stack", "Rendering Queue", "Global Queue"],
    ["Hard", "What does the 'this' keyword generally refer to?", "The current execution context", "The parent HTML element always", "The last variable declared", "The browser address"],
    ["Hard", "What is hoisting in JavaScript?", "Declarations are processed before code execution", "Variables are deleted automatically", "Functions run in parallel", "Objects are converted to strings"],
    ["Hard", "Which method creates an object with a specified prototype?", "Object.create()", "Object.assign()", "Object.keys()", "Object.freeze()"],
    ["Hard", "What is the purpose of async/await?", "To write promise-based asynchronous code more clearly", "To create CSS animations", "To declare private variables", "To stop the event loop"]
  ],

  "Operating Systems": [
    ["Easy", "Which is the main function of an operating system?", "Manage computer resources", "Create websites", "Edit images", "Write documents"],
    ["Easy", "Which part of an OS manages processes?", "Process Manager", "Compiler", "Text Editor", "Browser"],
    ["Easy", "What is a process?", "A program in execution", "A saved file", "A hardware device", "A programming language"],
    ["Easy", "Which memory is temporary and volatile?", "RAM", "ROM", "Hard Disk", "DVD"],
    ["Easy", "Which scheduling algorithm executes processes in arrival order?", "FCFS", "Round Robin", "SJF", "Priority"],
    ["Easy", "Which scheduling algorithm uses a time quantum?", "Round Robin", "FCFS", "SJF", "FIFO Page Replacement"],
    ["Easy", "What is the kernel?", "The core part of an operating system", "A web browser", "A database table", "A hardware cable"],
    ["Medium", "Which scheduling algorithm selects the shortest next CPU burst?", "SJF", "FCFS", "Round Robin", "FIFO"],
    ["Medium", "Which technique allows programs to use more memory than physical RAM?", "Virtual Memory", "Caching", "Spooling", "Formatting"],
    ["Medium", "What is a context switch?", "Switching the CPU from one process or thread to another", "Deleting a process", "Formatting memory", "Starting the computer"],
    ["Medium", "Which page replacement algorithm removes the page that entered memory first?", "FIFO", "LRU", "Optimal", "LFU"],
    ["Medium", "What is a semaphore used for?", "Process synchronization", "File compression", "Disk formatting", "Memory cleaning"],
    ["Medium", "Which memory allocation method divides memory into fixed-size blocks?", "Paging", "Segmentation", "Compaction", "Spooling"],
    ["Medium", "What is thrashing?", "Excessive paging that reduces system performance", "Fast CPU execution", "A file permission error", "A type of scheduling"],
    ["Hard", "Which condition is necessary for deadlock?", "Circular Wait", "Compilation", "Paging", "Buffering"],
    ["Hard", "Which algorithm is used for deadlock avoidance?", "Banker's Algorithm", "Round Robin", "FCFS", "FIFO"],
    ["Hard", "Which page replacement algorithm replaces the least recently used page?", "LRU", "FIFO", "Optimal", "Random"],
    ["Hard", "What is the purpose of a TLB?", "Cache recent virtual-to-physical address translations", "Schedule processes", "Store files permanently", "Manage user accounts"],
    ["Hard", "Which problem occurs when processes wait indefinitely for resources?", "Deadlock", "Compilation", "Fragmentation only", "Booting"],
    ["Hard", "What is an inode in a Unix-like file system?", "A structure storing file metadata", "A CPU scheduling algorithm", "A network protocol", "A memory register"]
  ]
};

const seedQuiz = async () => {
  try {
    await connectDB();

    const questions = [];

    for (const [subject, facts] of Object.entries(banks)) {
      facts.forEach(([difficulty, question, correctAnswer, ...wrongAnswers]) => {
        const marks = difficulty === "Easy" ? 1 : difficulty === "Medium" ? 2 : 3;

        questionStyles.forEach((style) => {
          questions.push({
            subject,
            difficulty,
            questionText: style(question),
            options: [correctAnswer, ...wrongAnswers],
            correctAnswer,
            explanation: "",
            marks
          });
        });
      });
    }

    await Quiz.deleteMany({});
    await Quiz.insertMany(questions);

    console.log(`Successfully added ${questions.length} quiz questions`);

    for (const subject of Object.keys(banks)) {
      console.log(`${subject}: ${banks[subject].length * questionStyles.length} questions`);
    }

    process.exit(0);
  } catch (error) {
    console.error("Quiz seeding failed:", error);
    process.exit(1);
  }
};

seedQuiz();
