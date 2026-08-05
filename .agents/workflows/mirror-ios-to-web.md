---
description: How to synchronize iOS design changes to the Web application
---

Whenever a design, navigation, or functional change is implemented in the iOS SwiftUI codebase (located in the `psychatricApp` directory), follow these steps to ensure parity in the React Web application:

1. **Identify the Source of Truth**: 
   - Locate the relevant `.swift` view file in `PhysiotherapistClinic - final FE 2/psychatricApp/psychatricApp/`.
   - Analyze the layout, components, and navigation logic (e.g., `TabView`, `NavigationStack`, `cards`, `gradients`).

2. **Map to Web Screens**:
   - `PatientDashboardView.swift` -> `src/pages/PatientDashboard.jsx` & `src/pages/patient/MindScreen.jsx`
   - `MedicationsView.swift` -> `src/pages/patient/SupportScreen.jsx`
   - `VideoListView.swift` -> `src/pages/patient/CalmScreen.jsx`
   - `TreeGrowthView.swift` -> `src/pages/patient/JourneyScreen.jsx`
   - `ProfileView.swift` -> `src/pages/patient/ProfileScreen.jsx`

3. **Apply Visual Parity**:
   - Use Tailwind CSS to match the iOS aesthetic:
     - **Colors**: Use the teal (`#14b8a6`) and blue (`#3b82f6`) palettes.
     - **Layout**: Use rounded-3xl (`rounded-[2rem]`) and shadow-sm/md to match iOS cards.
     - **Typography**: Match font weights and tracking (e.g., `font-black`, `tracking-tight`).
   - Replicate horizontal scrolling and grid layouts precisely as they appear in SwiftUI.

4. **Synchronize Navigation**:
   - If the iOS tab bar changes, update the `tabs` array in `PatientDashboard.jsx` or `DoctorDashboard.jsx`.
   - Ensure route paths in `App.jsx` stay aligned with iOS navigation destinations.

5. **Data Integration**:
   - Connect the new UI elements to the existing API service layer in `src/services/api.js`.
   - If iOS requires more data, update the web service to fetch from the Express backend accordingly.

**Note**: Changes made to the Web application do not necessarily need to be ported to iOS unless explicitly requested.
