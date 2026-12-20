export type LabStatus = "EXPERIMENTAL" | "PROTOTYPE" | "IN DEVELOPMENT" | "COMPLETED";
export type LabDemoId = "agent" | "api" | "erp" | "data" | "workflow" | "generative";

export type Experiment = {
  id: string;
  slug: string;
  title: string;
  status: LabStatus;
  demo: LabDemoId;
  tagline: string;
  stack: string[];
  objective: string;
  problem: string;
  approach: string[];
  architecture: string[];
  notes: string[];
  applications: string[];
};

export const experiments: Experiment[] = [
  {
    id: "LAB 001",
    slug: "ai-agent-playground",
    title: "AI Agent Playground",
    status: "PROTOTYPE",
    demo: "agent",
    tagline: "Watch an enterprise agent pick tools, call APIs and return structured output.",
    stack: ["TypeScript", "Simulated LLM routing", "MCP-style tool schemas", "OData v4 shapes"],
    objective: "Make the agent loop legible: show what happens between a natural-language request and a structured answer, without exposing private model reasoning.",
    problem: "Most agent demos are a chat bubble. Decision-makers can't see which tools were used, with which parameters, or where a human should step in.",
    approach: [
      "A deterministic intent router stands in for the model, so the demo is reproducible and runs entirely in the browser.",
      "Each run emits a concise execution log — request, intent detection, tool selection, API call, structured response — rather than free-form reasoning.",
      "Write actions stop at an approval gate; the playground never pretends to change data.",
    ],
    architecture: ["Request", "Intent detection", "Tool selection", "API call", "Structured response"],
    notes: [
      "The router uses keyword and entity patterns (customer numbers, item numbers, time ranges). It is intentionally simple — the point is the loop, not the NLP.",
      "API responses follow Business Central API v2.0 field naming so the shapes are realistic.",
      "Execution timings are simulated and labelled as such.",
    ],
    applications: ["ERP assistants", "Internal service desks", "Reporting copilots", "Agent design workshops"],
  },
  {
    id: "LAB 002",
    slug: "api-architecture-visualizer",
    title: "API Architecture Visualizer",
    status: "COMPLETED",
    demo: "api",
    tagline: "An interactive map of an integration landscape — inspect each system and watch events flow.",
    stack: ["SVG", "React", "Event-driven integration patterns", "JSON contracts"],
    objective: "Explain hub-and-spoke integration visually: responsibilities, events, payloads and failure handling.",
    problem: "Integration architecture usually lives in static diagrams that go stale and can't show behaviour — retries, dead letters, or what a payload looks like.",
    approach: [
      "Each node carries its responsibilities, published and consumed events and an example request/response pair.",
      "Scenarios animate packets along the real routes; a failure toggle shows retries and dead-lettering in monitoring.",
    ],
    architecture: ["CRM", "ERP", "HRIS", "Finance", "External API", "Integration layer"],
    notes: ["Routes are data, not drawings — adding a system means adding a node and its subscriptions.", "Animations respect reduced-motion preferences and fall back to step highlights."],
    applications: ["Integration discovery workshops", "Architecture documentation", "Onboarding engineers to a landscape"],
  },
  {
    id: "LAB 003",
    slug: "erp-intelligence",
    title: "ERP Intelligence",
    status: "IN DEVELOPMENT",
    demo: "erp",
    tagline: "A simulated Business Central workspace with API console, data import and natural-language queries.",
    stack: ["Business Central API v2.0 shapes", "OData query building", "AL import pattern", "TypeScript"],
    objective: "Prototype how AI assistance, APIs and import validation feel when they live inside the ERP workspace instead of beside it.",
    problem: "ERP users switch between screens, Excel and email to answer questions and load data. The ERP's own APIs are powerful but invisible to them.",
    approach: [
      "A fictional company dataset (customers, sales orders, purchase orders) rendered in ERP-style lists.",
      "An API console that builds real OData v4 query strings from the current filters and shows the JSON response.",
      "A natural-language query box that translates simple questions into OData filters — transparently.",
      "An import panel that runs the same validation rules as the Integration Framework case study.",
    ],
    architecture: ["Ask / filter", "OData query", "Simulated API", "Records", "Import validation"],
    notes: ["Next: multi-entity questions (orders for customers in a city), and an approval flow for draft documents.", "All records are fictional and generated locally."],
    applications: ["ERP copilots", "Data-load tooling for consultants", "Training environments"],
  },
  {
    id: "LAB 004",
    slug: "data-intelligence",
    title: "Data Intelligence",
    status: "PROTOTYPE",
    demo: "data",
    tagline: "An executive dashboard over a sample dataset you can reshape — scenarios, regions and filters.",
    stack: ["SVG charts", "TypeScript", "Scenario modelling", "KPI design"],
    objective: "Explore how scenario controls change the way executives interact with KPIs — from reading numbers to testing assumptions.",
    problem: "Dashboards answer 'what happened'. Leaders also ask 'what if' — and usually get a spreadsheet emailed back days later.",
    approach: [
      "A seeded synthetic dataset of revenue, headcount and operational KPIs by region and month.",
      "Scenario sliders (growth, hiring, price, efficiency) recompute every chart instantly in the browser.",
      "Region and period filters share state across all visuals.",
    ],
    architecture: ["Seeded dataset", "Scenario parameters", "Aggregation", "KPI layer", "Visuals"],
    notes: ["Charts are hand-built SVG — no charting library — to keep the bundle small and the style exact.", "All figures are synthetic."],
    applications: ["Budget planning", "Workforce planning", "Executive offsites"],
  },
  {
    id: "LAB 005",
    slug: "workflow-simulator",
    title: "Workflow Simulator",
    status: "EXPERIMENTAL",
    demo: "workflow",
    tagline: "Build a small automation flow from blocks, connect them, and run a simulated execution.",
    stack: ["React", "SVG", "Graph traversal", "Pointer & keyboard interaction"],
    objective: "Test a minimal, accessible visual editor for describing intelligent workflows with human approval steps.",
    problem: "Process conversations stall on abstraction. A tangible flow — with a run button — makes design decisions concrete in minutes.",
    approach: [
      "Six block types: Trigger, Data input, AI processing, Condition, Approval, Final action.",
      "Blocks can be dragged; connections are made port-to-port or from an accessible connections list.",
      "The simulator walks the graph from the trigger, follows condition branches and reports structural problems.",
    ],
    architecture: ["Trigger", "Data input", "AI processing", "Condition", "Approval", "Final action"],
    notes: ["Keyboard users can add and connect blocks without dragging.", "Validation catches unreachable blocks, missing final actions and cycles."],
    applications: ["Process discovery", "Automation scoping", "Teaching human-in-the-loop design"],
  },
  {
    id: "LAB 006",
    slug: "generative-systems",
    title: "Generative Systems",
    status: "EXPERIMENTAL",
    demo: "generative",
    tagline: "Original GLSL experiments behind BIRYA's visual language — with live controls.",
    stack: ["GLSL ES", "OGL", "WebGL", "Signed distance fields"],
    objective: "Develop a generative visual language that feels natural, technical and calm — and stays light enough for mobile GPUs.",
    problem: "Most WebGL showcases trade performance and accessibility for spectacle. We want atmosphere within a strict GPU budget.",
    approach: [
      "Six fragment-shader studies: the pearl field, silk, topographic contours, halftone, mist bands and a signed-distance wolf.",
      "One shared uniform contract (time, pointer, intensity, hue, scale) so controls work across every study.",
      "Reduced resolution rendering, DPR caps, off-screen pausing and still frames for reduced motion.",
    ],
    architecture: ["Uniforms", "Noise / SDF", "Colour mapping", "Post (vignette, grain)", "Canvas"],
    notes: ["The pearl field study became the site's signature gradient.", "The wolf study evaluates an exact polygon SDF — nine edges, unrolled for GLSL ES 1.00."],
    applications: ["Brand environments", "Data-art for reports", "Ambient interfaces"],
  },
];

export const getExperiment = (slug: string) => experiments.find((e) => e.slug === slug);

export const labNotes = [
  {
    id: "note-007",
    date: "2026-12-10",
    title: "Simulating an agent loop without faking intelligence",
    experiment: "LAB 001",
    explored: "Whether a browser-only demo can communicate how a tool-using agent works without a live model.",
    worked: "Showing a concise execution log (intent → tool → call → response) made the mechanism clearer than any chat transcript.",
    failed: "Free-text input invites questions the router can't handle. A graceful 'outside my approved tools' answer turned out to be the most honest demo of all.",
    discovery: "Approval gates are easier to explain when the agent visibly stops and waits.",
    next: "Connect the same UI to a real MCP server against a Business Central sandbox.",
  },
  {
    id: "note-006",
    date: "2026-12-02",
    title: "A shader budget for mobile",
    experiment: "LAB 006",
    explored: "How far the signature gradient can go on mid-range phones.",
    worked: "Rendering at ~50% resolution with a DPR cap of 1 is visually indistinguishable for soft, low-frequency imagery.",
    failed: "A sixth fbm octave added nothing visible and cost measurable frame time — removed.",
    discovery: "Pausing when off-screen matters more than micro-optimising the shader itself.",
    next: "Adaptive quality based on measured frame time.",
  },
  {
    id: "note-005",
    date: "2026-11-24",
    title: "Validation messages are a product feature",
    experiment: "LAB 003",
    explored: "What import errors should look like to an ERP user.",
    worked: "One sentence, the offending value, and what a valid value looks like.",
    failed: "Technical stack traces in the staging table — nobody reads them.",
    discovery: "Labels with placeholders in AL make good messages translatable for free.",
    next: "Group errors by rule to show systemic issues in a source system.",
  },
  {
    id: "note-004",
    date: "2026-11-15",
    title: "Drawing integration routes as data",
    experiment: "LAB 002",
    explored: "Keeping architecture diagrams in sync with how events actually route.",
    worked: "Defining nodes and subscriptions as data, then deriving both the drawing and the animation.",
    failed: "Free-positioned diagrams became unreadable beyond seven nodes.",
    discovery: "A hub-and-spoke layout explains the value of the integration layer by itself.",
    next: "Generate the map from a real subscription registry.",
  },
  {
    id: "note-003",
    date: "2026-11-06",
    title: "Accessible graph editing",
    experiment: "LAB 005",
    explored: "Whether a node editor can be usable without a mouse.",
    worked: "A parallel 'connections list' with selects gives keyboard and screen-reader users full control.",
    failed: "Arrow-key nudging of nodes was tedious and added little.",
    discovery: "Structural validation (unreachable blocks, cycles) is the feature people value most.",
    next: "Export flows as JSON for real workflow engines.",
  },
];
