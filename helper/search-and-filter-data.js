const [searchTerm, setSearchTerm] = useState("");

// Filtered data
const filteredData = categories?.filter((data) =>
  category.category_name.toLowerCase().includes(searchTerm.toLowerCase())
);

{
  /* Search box */
}
<div className="search-box">
  <input
    type="text"
    placeholder="Search ..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />
</div>;
