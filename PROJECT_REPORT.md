## DECLARATION

I hereby declare that this report titled “Enterprise Hub: An Integrated Marketplace, CRM, and Order Management Platform” is the result of my own original research, design, and implementation conducted during the official project period. The work presented reflects the methodologies, experiments, architectural decisions, and evaluations that I personally undertook or directly supervised. Any contributions from collaborators, mentors, or third‑party tools have been carefully integrated and are clearly identified where appropriate within the body of this report. All external sources of information—such as books, articles, documentation, and open‑source software—have been duly cited in the References section and acknowledged in line with academic and professional standards. The findings, interpretations, and conclusions contained herein represent my honest assessment of the system’s capabilities, limitations, and potential areas for future development. I affirm that this submission has not been previously presented, in whole or in part, for the award of any degree or certification. Furthermore, no parts of this document were copied or reproduced without proper attribution or permission where required. I accept full responsibility for any errors or omissions that may remain despite my best efforts at accuracy and completeness. This declaration is made in good faith and with a commitment to integrity in both scholarship and engineering practice.

## ACKNOWLEDEGMENT

I extend my sincere appreciation to everyone who supported the successful completion of this project. My deepest gratitude goes to my supervisor for insightful guidance, constructive critique, and the steady encouragement that shaped the project’s scope and rigor. I am thankful to colleagues and peers whose thoughtful feedback sessions revealed edge cases, improved user flows, and strengthened the overall software quality. I acknowledge the open‑source community for providing robust frameworks, libraries, and documentation that accelerated development while promoting best practices. Special thanks go to the testers and early users who generously shared their time to explore features, report issues, and validate assumptions in real‑world scenarios. I also appreciate the authors and researchers whose work on e‑commerce architectures, CRM models, and RBAC security informed key design decisions. My family and friends provided invaluable moral support and patience during intense development cycles and late‑night debugging. Lastly, I recognize the importance of the broader developer ecosystem—forums, tutorials, and maintainers—whose collective knowledge empowered me to overcome technical challenges. To all who contributed directly or indirectly, your commitment and belief in this endeavor were instrumental to its realization.

## CHAPTER ONE

### INTRODUCTION

Enterprise Hub is an integrated platform that combines a multi‑vendor marketplace, lightweight CRM capabilities, and end‑to‑end order management into a cohesive, modular system. The solution is organized as a monorepo with a backend API, a web frontend, and shared libraries that enable consistent types, utilities, and domain logic. By unifying commerce and customer engagement, the project addresses the fragmentation that often forces small and medium enterprises to juggle multiple tools. Core features include secure authentication, role‑based access control, product catalogs, cart and checkout flows, dispute handling, and basic analytics for sellers and administrators. The architecture emphasizes clear boundaries between presentation, services, and data, while allowing components to evolve independently. Development practices favor schema‑driven design, iterative delivery, and continuous verification through logs, seeded data, and targeted tests. The user experience is designed to be approachable for buyers and powerful for sellers, offering dashboards that surface the most important tasks. Administrators gain oversight across users, products, orders, and CRM tickets to ensure operational quality. Overall, Enterprise Hub demonstrates how a focused, extensible foundation can meet immediate needs and accommodate future growth.

### 1.1 INTRODUCTION

Modern SMEs face increasing complexity as they expand digital operations across discovery, sales, fulfillment, and ongoing support. Isolated tools can solve narrow problems but often create data silos, duplicated effort, and costly custom integrations that burden small teams. Enterprise Hub introduces a pragmatic foundation that prioritizes the essentials: listing and discovering products, managing carts and orders, tracking issues, and understanding performance. The system organizes users by roles—admin, seller, buyer—so permissions and interfaces align naturally with responsibilities. A modular approach reduces coupling, enabling incremental upgrades and focused maintenance without destabilizing the whole platform. The project marries familiar technologies with opinionated conventions to speed onboarding and encourage consistency. By centralizing workflows, it helps teams focus on serving customers rather than orchestrating disjointed tools. The result is a balanced platform that favors clarity over complexity while leaving room for measured expansion.

### 1.2 PROBLEM STATEMENT

Many small businesses rely on a patchwork of tools for catalog management, payments, customer records, and team coordination, which leads to duplicated data and inconsistent processes. Without centralized authentication and role management, enforcing permissions is error‑prone and auditing becomes difficult. Marketplace features often exist apart from CRM data, preventing sellers from viewing customer context while resolving disputes or inquiries. Manual, ad‑hoc workflows reduce visibility into sales funnels and bottlenecks, making it hard to prioritize improvements. Vendor dashboards may be missing or too generic, offering little guidance on actions that improve conversion and retention. Costs rise as teams assemble custom bridges, yet fragility increases because integrations are neither standardized nor monitored. Reporting is fragmented, preventing holistic insights across products, orders, and support. There is a need for an integrated, secure, and extensible system that aligns commerce with customer engagement. Enterprise Hub seeks to address these pain points with a unified approach.

### 1.3 SCOPE

The project focuses on delivering a functional marketplace where sellers publish products, buyers browse and purchase, and administrators govern the ecosystem. In scope are authentication, role‑based access control, product catalogs, carts, checkout initiation, order creation, and basic dispute or ticket tracking. The frontend includes public pages and role‑specific dashboards designed to streamline routine tasks and surface actionable information. Administrative features cover user oversight, marketplace moderation, and foundational reporting. Out of scope are full ERP capabilities, advanced accounting, multi‑warehouse logistics, and complex marketing automation. Third‑party marketplace federation and multi‑gateway payment orchestration are deferred to future phases. The scope intentionally favors a lean, cohesive MVP that can be piloted with real users and extended iteratively.

### 1.4 AIMS AND OBJECTIVES

The primary aim is to provide a unified platform that simplifies selling, customer engagement, and operations for SMEs. Objectives include implementing secure authentication and role‑aware authorization to protect data and streamline access. The system enables product listing, search, rich product views, and seamless cart and checkout flows. It offers seller dashboards with inventory, order tracking, and basic analytics to guide decision‑making. For administrators, it delivers tools for user management, dispute resolution, and marketplace governance. Another objective is to document the architecture clearly so future contributors can extend the platform with minimal friction. The project also targets maintainability through coherent conventions and shared types. A final objective is to validate the MVP with realistic data and feedback loops that inform continuous improvement.

### 1.5 SIGNIFICANCE

By consolidating essential capabilities into one platform, Enterprise Hub reduces context‑switching and the hidden costs of integrating disparate systems. Centralized roles and permissions improve security posture and auditability, which is critical for growing organizations. A shared data model aligns catalog, orders, and support activities, enabling richer insights and faster issue resolution. Modular architecture and documentation lower the barrier for onboarding new developers and experimenting with features. For sellers, actionable dashboards translate data into guidance, improving conversion and retention. For buyers, a consistent, reliable experience builds trust and encourages repeat purchases. Administrators gain clearer oversight, which supports policy enforcement and quality assurance. Overall, the project accelerates time‑to‑value while creating a foundation that is both practical today and adaptable tomorrow.

### 1.6 PROJECT BENEFICIARIES

The platform benefits sellers who require intuitive tools to manage products, monitor orders, and respond to customer needs efficiently. Buyers gain a streamlined marketplace experience with clear navigation, transparent checkout, and accessible order history. Administrators benefit from governance features that centralize oversight across users, listings, and support activities. Customer support teams can work more effectively when CRM tickets relate directly to orders and products. Business analysts and stakeholders gain cohesive data for tracking performance and informing roadmap priorities. Developers and maintainers benefit from a coherent architecture, shared utilities, and documented patterns that speed iteration. Educational institutions and incubators can use the system as a teaching and experimentation platform. Overall, the broader community profits from a reliable, extensible solution that lowers barriers to digital commerce participation.

## CHAPTER TWO

### REVIEWS OF LITERATURE AND TOOLS

This project draws upon foundational literature in e‑commerce platform design, customer relationship management, and role‑based access control, synthesizing best practices into a focused MVP. Prior research emphasizes modular architectures that separate presentation, services, and data to improve maintainability and scalability. CRM studies underscore the value of unifying customer interactions with transactional history to shorten resolution time and improve satisfaction. RBAC literature highlights the importance of least privilege and clear permission boundaries to reduce risk and operational overhead. On the tooling side, Node.js and TypeScript provide a productive runtime with strong typing across boundaries, while Prisma offers an expressive ORM aligned with schema‑first workflows. Frontend practices favor progressive enhancement and reusable components to keep user experiences responsive and consistent. Collectively, these insights inform the design choices that prioritize clarity, security, and extensibility within real‑world constraints.

### 2.1 REVIEW OF EXISTING SYSTEM

Traditional marketplace platforms excel at product discovery, cart operations, and payment processing, but they frequently treat support and customer context as separate concerns. Standalone CRM systems provide structured case management, contact histories, and analytics, yet they lack direct ties to carts and orders, forcing teams to reconcile data manually. Enterprise suites aim to cover both spaces with comprehensive modules, but their license costs, configuration complexity, and operational overhead often exceed the capacity of small organizations. Many SMEs therefore stitch together point solutions with brittle integrations that degrade over time and are difficult to monitor. Existing systems also vary widely in how they implement roles and permissions, leading to inconsistent security postures and maintenance burdens. While each category demonstrates maturity within its domain, the combined needs of small teams—simple, integrated, and affordable—remain underserved. This gap motivates a lean platform that unifies commerce and CRM without imposing enterprise‑level complexity.

### 2.2 LIMITATION OF EXISTING SYSTEM

A recurring limitation of existing offerings is the integration overhead required to synchronize products, orders, and support records across systems. Without standardized schemas and event flows, teams resort to ad‑hoc scripts that are fragile and labor‑intensive. Role customization is often shallow or inconsistent, preventing fine‑grained control and complicating audits. Subscription costs scale poorly when multiple tools are combined, pushing SMEs to compromise on features or accept operational risk. Reporting across systems is fragmented, obscuring the relationships between customer behavior, sales performance, and support outcomes. Vendor lock‑in and opaque data export paths further hinder adaptability. Finally, many platforms assume dedicated IT staff for setup and maintenance, which small teams rarely have, resulting in delayed fixes and reduced reliability.

### LIMITATION OF EXISTING SYSTEM

To align with the provided outline, this section reiterates the central constraints of current solutions: substantial integration friction between commerce and CRM, cumulative subscription and maintenance costs, and steep learning curves for non‑specialist teams. Data silos undermine decision‑making and delay response times, while inconsistent permission models increase the likelihood of misconfiguration. The absence of unified reporting obscures the end‑to‑end customer journey, making optimization reactive rather than proactive. Together, these limitations justify a platform that is deliberately cohesive, economical, and approachable.

### 2.3 PROPOSED SYSTEM

Enterprise Hub proposes a role‑aware, integrated platform that connects product catalogs, carts, orders, and support interactions within a single coherent data model. Authentication and authorization are centralized so that permissions remain consistent across interfaces and services. The monorepo structure consolidates shared types and utilities, promoting reuse and consistency between the API and frontend. Persistence is managed through a schema‑first approach with Prisma and migrations, enabling reproducible environments and transparent evolution. The platform emphasizes practical defaults—clear endpoints, predictable behaviors, and streamlined UI patterns—so users can accomplish common tasks with minimal friction. By aligning commerce operations with CRM context, sellers and admins can act faster and with better information. The design leaves room for future integrations while providing immediate value as an MVP.

### 2.4 FEATURES OF PROPOSED SYSTEM

Key features include secure user authentication, session handling, and role‑based checks that enforce least‑privilege access throughout the application. Sellers can create and manage product listings with categories, images, and inventory status, while buyers browse, search, and filter to find relevant items efficiently. A unified cart and checkout flow supports order creation and basic payment handling suitable for MVP pilots. Seller dashboards surface order statuses, disputes, and lightweight metrics that guide daily operations. Administrators gain oversight into users, listings, and tickets, along with tools to moderate content and resolve escalations. CRM interactions—such as creating tickets and notes—are linked to orders and users, ensuring support actions occur in context. The UI follows consistent patterns and components to reduce cognitive load and increase usability across roles.

### 2.5 LIMITATION OF PROPOSED SYSTEMS

The MVP is not intended to replace a full ERP or advanced accounting platform, and it does not implement multi‑warehouse logistics or complex tax scenarios by default. Payment flows may begin with a mock gateway or a single provider, deferring multi‑provider orchestration and reconciliation to later phases. CRM functionality is intentionally lightweight and lacks advanced automation, SLA management, or omnichannel support at this stage. Performance optimizations target typical SME loads rather than high‑scale marketplace traffic, which would require further tuning and infrastructure. Some integrations are stubbed or documented for future work to avoid over‑engineering before user validation. These constraints keep the project focused and deliverable while leaving a clear path for growth.

## CHAPTER THREE

### METHODOLOGY

The project follows an incremental, modular methodology that separates concerns across API, web, and shared packages while maintaining a unified domain model. Schema‑driven development anchors database and API design, ensuring consistency between data structures and application code. Iterations proceed in small, testable increments that deliver vertical slices—from database to UI—so value is validated early. Documentation and conventions evolve alongside code to minimize onboarding time and promote predictable patterns. Logging, seeded data, and environment parity with Docker Compose support continuous verification across local and test setups. Risk is reduced by deferring nonessential complexity until user feedback warrants it. This approach balances delivery speed with code quality, enabling measurable progress without compromising maintainability.

### 3.0.0 OVERVIEW

The project lifecycle progresses through requirements elicitation, architectural design, iterative implementation, testing, and documentation. Requirements are distilled into a minimal set of high‑impact features targeting sellers, buyers, and administrators. Architecture plans define boundaries, data ownership, and integration points to avoid hidden coupling. Implementation proceeds in iterations that deliver end‑to‑end functionality, verified by manual exploratory tests and log analysis. Documentation captures decisions, interfaces, and operating procedures to preserve context as the system evolves. Feedback loops from users and stakeholders inform prioritization and scope adjustments. The process emphasizes clarity, resilience, and traceability from concept to deployment.

### 3.1 METHODOLOGY

Practically, the methodology expresses itself through a monorepo that houses `apps/api`, `apps/web`, and `packages/shared` for cohesion and shared tooling. Database‑first development uses a Prisma schema to align models and queries, tracked through migrations for reproducible state. API contracts are codified with TypeScript types that flow between server and client, reducing mismatch errors. The frontend favors progressive enhancement: static pages provide immediate usability while shared scripts and components add interactivity as needed. Each iteration includes small refactors to maintain code health, and changes are validated with seeded data and local orchestration. This disciplined cadence enables reliable delivery without sacrificing flexibility.

### 3.2 DATA COLLECTION

Data for development and evaluation comes from seed scripts and curated mock datasets located under `public/js/data/`. These sources enable consistent scenarios for exploring marketplace flows, seller operations, and CRM interactions. Application logs in the `logs/` directory provide signals for debugging, performance profiling, and behavior verification. Where feasible, anonymized synthetic data simulates edge cases—such as high‑volume carts or dispute spikes—to stress specific components. This approach balances realism with safety, avoiding exposure of sensitive information while still yielding actionable insights.

### 3.3 DATA COLLECTION TECHNIQUE

Data collection techniques include CRUD telemetry on API endpoints to measure throughput, error rates, and latency for critical operations. Frontend events capture navigation paths, search usage, cart interactions, and checkout initiation to validate user experience assumptions. Correlating these signals with order outcomes and support tickets helps identify friction points across the journey. Qualitative feedback from testers complements telemetry by highlighting confusing flows or missing affordances. Together, these techniques inform iterative improvements grounded in evidence.

### 3.4 REQUIREMENT SPECIFICATIONS

#### 3.4.1 FUNCTIONAL REQUIREMENTS

Functional requirements encompass user registration, login, and role assignment to segregate permissions across admin, seller, and buyer personas. The catalog supports product creation, listing, search, and detailed views with essential attributes. Buyers can manage carts, initiate checkout, and create orders; sellers can track fulfillment and respond to disputes. Administrative controls cover user lifecycle oversight and marketplace moderation. Basic CRM capabilities allow creating and viewing tickets or notes associated with orders and users, ensuring support occurs in context. These functions collectively deliver a coherent MVP for real‑world pilots.

#### 3.4.2 NON-FUNCTIONAL REQUIREMENTS

Non‑functional requirements include security through robust RBAC enforcement and input validation, reliability via idempotent operations and transactional integrity where appropriate, and performance targets focused on responsive user interactions with efficient queries. Maintainability is supported by modular code organization, clear naming, and living documentation. Observability through logs and metrics aids diagnosis and guides optimization efforts. Portability is aided by containerized environments that mirror production configurations.

### 3.5 ARCHITECTUAL REVIEW

The backend is a Node.js/TypeScript API that uses Prisma for database access and migrations managed under `apps/api/`. The frontend consists of a web application structure in `apps/web/` and static pages in `public/`, augmented by shared scripts for cart, auth, and payments. Cross‑cutting types and utilities live in `packages/shared/`, enabling consistent domain models across services. This arrangement reduces duplication and clarifies ownership boundaries while enabling parallel development.

### 3.6 TECHNOLOGY REVIEW

The technology stack centers on Node.js and TypeScript with Express‑style routing to balance familiarity and productivity. Prisma provides an ergonomic ORM that maps closely to relational database schemas and supports safe schema evolution. Docker Compose orchestrates local services for consistency across machines. Client‑side JavaScript powers the public site with shared modules for authentication, roles, and cart management, while the `apps/web/` structure offers a path toward a more dynamic frontend as needs grow.

### 3.7 HARDWARE REQUIREMENTS

For development, a machine with at least 8 GB of RAM, a multi‑core CPU, and SSD storage is recommended to run containers, database services, and build tools smoothly. For deployment, a container‑ready host with sufficient CPU and memory is needed, along with a database instance provisioned for adequate IOPS and storage growth. Resource sizing should be revisited as traffic and data volumes increase.

### 3.8 SOFTWARE REQUIREMENTS

Required software includes Node.js LTS with npm for building and running services, Docker and Docker Compose for environment parity, and a relational database configured through Prisma. Optional tooling includes a modern code editor with TypeScript support and extensions for linting and formatting to maintain code quality. Environment variables are managed via `.env` files with a checked‑in example for quick setup.

### 3.9 UML MODEL

The UML model includes a use case diagram showing Admin, Seller, and Buyer interacting with Authentication, Catalog, Cart, Orders, and CRM components. Sequence diagrams illustrate critical flows such as login (credential validation, token issuance, session checks), checkout (cart validation, order creation, payment handling), and ticket creation (user context retrieval, ticket persistence, notification triggers). These models clarify responsibilities and integration points across layers.

### 3.12 CLASS DIAGRAM

Key entities include User, Role, Product, Category, Cart, CartItem, Order, OrderItem, Ticket, Note, and Business. Relationships capture one‑to‑many links such as User→Order and Product→OrderItem, as well as associations between Orders and Tickets for support context. The diagram reflects practical normalization while keeping queries straightforward. Derived views and aggregates provide efficient reads for dashboards without compromising write paths.

### 3.13 SYSTEM ARCHITECTURE

The system architecture follows a three‑layer pattern: presentation (static pages and web app), API services, and data persistence. Shared libraries provide cross‑cutting types and utilities to enforce consistency. REST endpoints expose domain operations with clear boundaries, and the data layer evolves through controlled migrations. This structure supports separation of concerns, testability, and operational clarity.

### 3.14 COMPONENTS DESIGN

Components are organized around core domains. The Auth component handles login, token verification, and role enforcement using middleware in `backend/middleware/auth.js` and `backend/middleware/rbac.js`. The Catalog component provides listing, search, and detail views with reusable UI and client scripts under `public/js/`. Cart and Orders implement shared cart state, checkout initiation, and order creation with clear error handling. The CRM component links tickets and notes to users and orders, enabling contextual support and admin review. Cross‑cutting concerns—validation, logging, and error handling—are standardized to ensure consistent behavior.

### 3.15 USERS OF SYSTEM

Primary users are Administrators, Sellers, and Buyers. Administrators oversee governance, user and role management, and dispute resolution while ensuring policy compliance and data quality. Sellers manage product catalogs, monitor orders, and review basic analytics to optimize operations. Buyers browse the marketplace, make purchases, view order history, and raise tickets when issues arise. Each role experiences tailored interfaces and permissions to keep interactions focused and secure.

### 3.16 USER INTERFACE

The user interface combines public pages under `public/`—styled with modern CSS—with role‑specific dashboards that foreground the most relevant tasks. Consistent navigation, typography, and component patterns reduce learning time and strengthen brand identity. Feedback mechanisms, such as toasts and inline validation, guide users through key flows like login, adding to cart, and checkout. Accessibility and responsiveness are considered so the application remains usable across devices and contexts.

## CHAPTER FOUR

### IMPLEMENTATION AND TESTING

Implementation proceeds in modular increments that deliver complete slices of functionality across the stack. Each feature begins with data model updates expressed as Prisma schema changes and migrations. API endpoints are then implemented with clear contracts and validation, followed by frontend integration using shared utilities for auth, roles, and cart management. Feature flags or environment toggles control rollout where appropriate. Testing combines manual exploratory passes across core user journeys with targeted automated checks for critical paths. Logs and seeded scenarios are used to verify correctness and measure basic performance, ensuring regressions are detected early.

### 4.1 SYSTEM TESTING

System testing focuses on validating end‑to‑end flows under realistic conditions. Critical paths include authentication and session verification, product discovery and detail views, cart operations, checkout and order creation, and CRM ticketing. Where available, unit tests cover shared utilities and isolated API handlers, while integration checks confirm data consistency across services. Docker Compose orchestrates dependent services to mirror production configurations closely. Seeded data enables repeatable scenarios for regression checks, and logs provide visibility into error handling and latency hotspots. Findings inform iterative refinements to both code and configuration.

### 4.2 REPRESENTATION AND INTERPRETATION OF DATA

Operational data is summarized in dashboards that contextualize activity for different roles. Sellers view order trends over time, top‑performing products, and fulfillment statuses to prioritize actions. Marketplace analytics examine conversion funnels from product views through cart additions to completed orders, highlighting friction points. CRM insights include ticket volumes, common categories, and resolution times to guide staffing and process improvements. These representations are intentionally lightweight at MVP stage, favoring clarity and explainability over exhaustive metrics. As usage grows, the measurement model can evolve toward more advanced analytics.

## CHAPTER FIVE

### RECOMMENDATION AND CONCLUSION

### 5.1 RECOMMENDATION

To prepare the platform for broader pilots, integrate a production‑grade payment gateway with webhook verification, idempotent processing, and clear error handling. Expand automated testing with unit, integration, and basic end‑to‑end suites tied to continuous integration to prevent regressions. Enhance CRM capabilities by adding SLA tracking, templated responses, and notification hooks for status changes. Implement structured audit logging across critical operations and tighten RBAC with more granular permissions where needed. Consider background job processing for long‑running tasks and introduce rate limiting on sensitive endpoints. Finally, plan for observability using metrics and tracing to guide performance tuning and incident response.

### 5.2 EVALUATION

The system achieves its primary objectives by unifying marketplace operations with basic CRM in a secure, role‑aware framework. The modular architecture and shared utilities reduce duplication and improve maintainability. Early evaluations with seeded scenarios indicate responsive interfaces and stable order flows under typical SME loads. Some features remain intentionally lean—such as payments and advanced analytics—to prioritize learnability and delivery speed. As real users engage with the platform, telemetry and feedback should guide targeted optimizations and feature depth. Overall, the project is suitable for pilot deployments with a clear path to maturation.

### 5.3 CONCLUSIONS

Enterprise Hub demonstrates that a cohesive, extensible platform can streamline SME commerce and customer engagement by aligning catalog, checkout, and support around a shared data model. The approach balances practicality with forward‑looking design, enabling immediate value while preserving options for future integrations and scale. By emphasizing role clarity, consistent UI patterns, and predictable APIs, the system lowers operational friction for all stakeholders. Continued investment in testing, observability, and payments will strengthen reliability and trust as adoption grows. With iterative refinement guided by real‑world usage, the platform can evolve into a robust foundation for digital marketplaces.

## REFERENCES

- Prisma ORM documentation — Data modeling, migrations, and type‑safe queries for Node.js applications.
- Node.js and Express ecosystem resources — Server‑side JavaScript patterns for routing, middleware, and performance.
- RBAC best practices literature — Principles of least privilege, role hierarchies, and permission audits.
- E‑commerce platform design patterns — Catalog structure, cart and checkout workflows, and order lifecycle management.
- CRM research and practitioner guides — Case management models, ticket categorization, and resolution metrics.
- Docker and Docker Compose references — Environment parity and service orchestration for development and testing.
- Web accessibility and usability guidelines — Inclusive design considerations for forms, navigation, and feedback.


