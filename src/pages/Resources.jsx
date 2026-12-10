
import { useEffect, useState } from "react";

// Resources page ke icons import karna
import {
  Search,
  BookOpen,
  PlayCircle,
  ExternalLink,
  FileText,
  Code,
  Database,
  Brain
} from "lucide-react";

// Backend se resources fetch karne wala function import karna
import { getResources } from "../Services/ResourcesService.js";

function Resources() {

  // Search aur category ki states
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // Backend se aane wale resources store karna
  const [resources, setResources] = useState([]);

  // Loading aur error ki states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Component load hone par backend se resources lana
  useEffect(() => {
    const fetchResources = async () => {
      try {
        setLoading(true);
        setError("");

        // Backend API call karna
        const response = await getResources();

        // Backend response se resources nikalna
        const resourceList = Array.isArray(response)
          ? response
          : response.data || response.resources || [];

        // Resources state mein save karna
        setResources(resourceList);

      } catch (error) {

        // Error message show karna
        setError(error.message);

      } finally {

        // Loading complete karna
        setLoading(false);
      }
    };

    fetchResources();
  }, []);

  // Category ke according icon select karna
  const getResourceIcon = (itemCategory) => {
    const icons = {
      DSA: Code,
      Python: Code,
      JavaScript: BookOpen,
      DBMS: Database,
      React: Brain,
      OS: FileText,
      "Web Development": Code
    };

    return icons[itemCategory] || BookOpen;
  };

  // Search aur category ke according resources filter karna
  const filteredResources = resources.filter((item) => {

    // Title aur description mein search karna
    const matchesSearch =
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());

    // Selected category check karna
    const matchesCategory =
      category === "All" || item.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="resources-page">

      {/* Page heading */}
      <div className="resources-header">
        <div>
          <h1>Learning Resources 📚</h1>
          <p>Explore tutorials, notes, courses and coding resources.</p>
        </div>
      </div>

      {/* Top banner */}
      <div className="resources-banner">
        <div>
          <h2>Upgrade Your Skills 🚀</h2>
          <p>
            Find the right learning material and improve your knowledge.
          </p>
        </div>

        <BookOpen size={55} />
      </div>

      {/* Search box */}
      <div className="resource-search">
        <Search size={20} />

        <input
          type="text"
          placeholder="Search learning resources..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Category filters */}
      <div className="resource-filters">

        {[
          "All",
          "DSA",
          "Python",
          "JavaScript",
          "DBMS",
          "React",
          "OS",
          "Web Development"
        ].map((item) => (

          // Selected category ka button active dikhana
          <button
            key={item}
            className={category === item ? "active-filter" : ""}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>

        ))}

      </div>

      {/* Resources count */}
      <div className="resource-section-heading">
        <h2>Explore Resources</h2>
        <span>{filteredResources.length} Resources Found</span>
      </div>

      {/* Loading message show karna */}
      {loading ? (

        <div className="no-resources">
          <BookOpen size={40} />
          <h3>Loading Resources...</h3>
        </div>

      ) : error ? (

        /* API error show karna */
        <div className="no-resources">
          <h3>{error}</h3>
        </div>

      ) : (

        /* Backend se aaye resource cards show karna */
        <div className="resources-grid">

          {filteredResources.length > 0 ? (

            filteredResources.map((item) => {

              // Category ke according icon lena
              const Icon = getResourceIcon(item.category);

              return (
                <div className="resource-card" key={item._id}>

                  {/* Resource card ka top section */}
                  <div className="resource-card-top">
                    <div className="resource-icon">
                      <Icon size={25} />
                    </div>

                    <span className="resource-type">
                      Resource
                    </span>
                  </div>

                  {/* Resource ka title aur description */}
                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                  {/* Resource ki category aur difficulty */}
                  <div className="resource-details">
                    <span>{item.category}</span>
                    <span>{item.difficulty}</span>
                  </div>

                  {/* Resource open karne ka button */}
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="resource-open-btn"
                  >
                    Start Learning
                    <ExternalLink size={16} />
                  </a>

                </div>
              );
            })

          ) : (

            // Koi resource match nahi hua
            <div className="no-resources">
              <BookOpen size={40} />
              <h3>No Resources Found</h3>
              <p>Try searching with another keyword.</p>
            </div>

          )}

        </div>
      )}

    </div>
  );
}

// Resources component export karna
export default Resources;
