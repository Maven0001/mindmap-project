import { useState, useEffect, useRef } from "react";
import * as d3 from "d3";
import { Edit2, X, Check, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { initialData } from "../../data/initialData";

function MindmapApp() {
  const [mindmapData, setMindmapData] = useState(initialData);
  const [selectedNode, setSelectedNode] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedLabel, setEditedLabel] = useState("");
  const [editedSummary, setEditedSummary] = useState("");
  const [editedDescription, setEditedDescription] = useState("");
  const [showSidebar, setShowSidebar] = useState(false);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [collapsedNodes, setCollapsedNodes] = useState(new Set());

  const svgRef = useRef(null);
  const tooltipRef = useRef(null);
  const zoomRef = useRef(null);

  const getNodeColor = (type) => {
    switch (type) {
      case "root":
        return "#60a5fa";
      case "category":
        return "#4ade80";
      case "subcategory":
        return "#fb923c";
      default:
        return "#9ca3af";
    }
  };

  const prepareHierarchy = (data) => {
    const filterCollapsed = (node) => {
      if (!node.children) return node;

      const filteredChildren = collapsedNodes.has(node.id)
        ? []
        : node.children.map(filterCollapsed);

      return { ...node, children: filteredChildren };
    };

    return filterCollapsed(data);
  };

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 1200;
    const height = 800;

    // Clear previous content
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3
      .select(svgRef.current)
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("viewBox", `0 0 ${width} ${height}`);

    const g = svg.append("g");

    // Setup zoom
    const zoom = d3
      .zoom()
      .scaleExtent([0.1, 4])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);
    zoomRef.current = zoom;

    // Create hierarchy
    const hierarchyData = prepareHierarchy(mindmapData);
    const root = d3.hierarchy(hierarchyData);

    const treeLayout = d3
      .tree()
      .size([width - 200, height - 200])
      .separation((a, b) => (a.parent === b.parent ? 1 : 1.2));

    treeLayout(root);

    // Adjust positions
    root.descendants().forEach((d) => {
      d.y = d.depth * 180;
      d.x = d.x + 100;
      d.y = d.y + 100;
    });

    // Draw links
    g.selectAll(".link")
      .data(root.links())
      .join("path")
      .attr("class", "link")
      .attr(
        "d",
        d3
          .linkVertical()
          .x((d) => d.x)
          .y((d) => d.y)
      )
      .attr("fill", "none")
      .attr("stroke", "#64748b")
      .attr("stroke-width", 2)
      .attr("opacity", 0.6);

    // Draw nodes
    const nodes = g
      .selectAll(".node")
      .data(root.descendants())
      .join("g")
      .attr("class", "node")
      .attr("transform", (d) => `translate(${d.x},${d.y})`)
      .style("cursor", "pointer");

    // Node circles
    nodes
      .append("ellipse")
      .attr("rx", (d) => d.data.label.length * 4 + 20)
      .attr("ry", 30)
      .attr("fill", (d) => getNodeColor(d.data.type))
      .attr("stroke", (d) =>
        selectedNode?.id === d.data.id ? "#a855f7" : "#fff"
      )
      .attr("stroke-width", (d) => (selectedNode?.id === d.data.id ? 4 : 2))
      .style("filter", "drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))")
      .on("mouseenter", function (event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr("rx", (d) => d.data.label.length * 4 + 25)
          .attr("ry", 35);

        setHoveredNode(d.data);

        const tooltip = d3.select(tooltipRef.current);
        tooltip
          .style("display", "block")
          .style("left", `${event.pageX + 10}px`)
          .style("top", `${event.pageY + 10}px`);
      })
      .on("mouseleave", function () {
        d3.select(this)
          .transition()
          .duration(200)
          .attr("rx", (d) => d.data.label.length * 4 + 20)
          .attr("ry", 30);

        setHoveredNode(null);
        d3.select(tooltipRef.current).style("display", "none");
      })
      .on("click", (event, d) => {
        event.stopPropagation();
        setSelectedNode(d.data);
        setShowSidebar(true);
        setIsEditing(false);
      });

    // Node labels
    nodes
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .style("font-size", "12px")
      .style("font-weight", "600")
      .style("fill", "#1f2937")
      .style("pointer-events", "none")
      .selectAll("tspan")
      .data((d) => d.data.label.split("\n"))
      .join("tspan")
      .attr("x", 0)
      .attr("dy", (d, i) => (i === 0 ? "0em" : "1.2em"))
      .text((d) => d);

    // Center the view
    const bounds = g.node().getBBox();
    const fullWidth = width;
    const fullHeight = height;
    const midX = bounds.x + bounds.width / 2;
    const midY = bounds.y + bounds.height / 2;
    const scale =
      0.8 / Math.max(bounds.width / fullWidth, bounds.height / fullHeight);
    const translate = [
      fullWidth / 2 - scale * midX,
      fullHeight / 2 - scale * midY,
    ];

    svg.call(
      zoom.transform,
      d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale)
    );
  }, [mindmapData, selectedNode, collapsedNodes]);

  const handleZoomIn = () => {
    d3.select(svgRef.current)
      .transition()
      .duration(300)
      .call(zoomRef.current.scaleBy, 1.3);
  };

  const handleZoomOut = () => {
    d3.select(svgRef.current)
      .transition()
      .duration(300)
      .call(zoomRef.current.scaleBy, 0.7);
  };

  const handleFitView = () => {
    const svg = d3.select(svgRef.current);
    const g = svg.select("g");
    const bounds = g.node().getBBox();
    const width = 1200;
    const height = 800;

    const midX = bounds.x + bounds.width / 2;
    const midY = bounds.y + bounds.height / 2;
    const scale = 0.8 / Math.max(bounds.width / width, bounds.height / height);
    const translate = [width / 2 - scale * midX, height / 2 - scale * midY];

    svg
      .transition()
      .duration(750)
      .call(
        zoomRef.current.transform,
        d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale)
      );
  };

  const handleEdit = () => {
    if (!selectedNode) return;
    setEditedLabel(selectedNode.label);
    setEditedSummary(selectedNode.summary);
    setEditedDescription(selectedNode.description);
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    if (!selectedNode) return;

    const updateNode = (data) => {
      if (data.id === selectedNode.id) {
        return {
          ...data,
          label: editedLabel,
          summary: editedSummary,
          description: editedDescription,
        };
      }
      if (data.children) {
        return {
          ...data,
          children: data.children.map(updateNode),
        };
      }
      return data;
    };

    setMindmapData(updateNode(mindmapData));
    setIsEditing(false);
  };

  const handleExpandCollapse = () => {
    if (!selectedNode) return;

    const newCollapsed = new Set(collapsedNodes);

    if (newCollapsed.has(selectedNode.id)) {
      newCollapsed.delete(selectedNode.id);
    } else {
      newCollapsed.add(selectedNode.id);
    }

    setCollapsedNodes(newCollapsed);
  };

  return (
    <div className="w-screen h-screen flex bg-gray-900">
      {/* Main Mindmap */}
      <div className="flex-1">
        <svg ref={svgRef} className="w-full h-full" />

        {/* Controls */}
        <div className="absolute bottom-6 left-6 bg-black rounded-lg shadow-xl p-2 flex flex-col gap-2">
          <button
            onClick={handleZoomIn}
            className="p-2 cursor-pointer rounded transition"
            title="Zoom In"
          >
            <ZoomIn size={20} />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 cursor-pointer rounded transition"
            title="Zoom Out"
          >
            <ZoomOut size={20} />
          </button>
          <button
            onClick={handleFitView}
            className="p-2 cursor-pointer rounded transition"
            title="Fit View"
          >
            <Maximize2 size={20} />
          </button>
        </div>

        {/* Tooltip */}
        <div
          ref={tooltipRef}
          className="absolute pointer-events-none bg-gray-900 text-white text-sm rounded-lg px-4 py-3 shadow-xl max-w-xs"
          style={{ display: "none" }}
        >
          {hoveredNode && (
            <div>
              <div className="font-semibold mb-1">Quick Info:</div>
              <div>{hoveredNode.summary}</div>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar */}
      {showSidebar && selectedNode && (
        <div className="w-96 bg-gray-800 border-l border-gray-700 overflow-y-auto shadow-2xl">
          <div className="p-6">
            <div className="flex items-center justify-between mt-2 mb-6">
              <h2 className="text-xl font-bold text-white ">Node Details</h2>
              <button
                onClick={() => setShowSidebar(false)}
                className="text-white hover:text-blue-600 cursor-pointer transition"
              >
                <X size={20} />
              </button>
            </div>

            {!isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wider">
                    Label
                  </label>
                  <p className="text-white font-semibold text-lg mt-1">
                    {selectedNode.label}
                  </p>
                </div>

                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wider">
                    Summary
                  </label>
                  <p className="text-gray-300 mt-1">{selectedNode.summary}</p>
                </div>

                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wider">
                    Description
                  </label>
                  <p className="text-gray-300 mt-1 leading-relaxed">
                    {selectedNode.description}
                  </p>
                </div>

                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wider">
                    Type:
                  </label>
                  <span className="inline-block mt-1 px-2 py-1 ml-1 bg-blue-600 text-white text-sm rounded-full">
                    {selectedNode.type}
                  </span>
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    onClick={handleEdit}
                    className="flex-1 flex items-center justify-center gap-2  bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    <Edit2 size={16} />
                    Edit
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wider block mb-2">
                    Label
                  </label>
                  <input
                    type="text"
                    value={editedLabel}
                    onChange={(e) => setEditedLabel(e.target.value)}
                    className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wider block mb-2">
                    Summary
                  </label>
                  <input
                    type="text"
                    value={editedSummary}
                    onChange={(e) => setEditedSummary(e.target.value)}
                    className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wider block mb-2">
                    Description
                  </label>
                  <textarea
                    value={editedDescription}
                    onChange={(e) => setEditedDescription(e.target.value)}
                    rows={6}
                    className="w-full bg-gray-700 text-white px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none resize-none"
                  />
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    onClick={handleSaveEdit}
                    className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
                  >
                    <Check size={16} />
                    Save
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default MindmapApp;
