# Naologic Work Orders Timeline Scheduler

An Angular 18 application for visualizing and scheduling work orders on a timeline using CSS Grid.

![Work Orders Timeline](https://via.placeholder.com/800x400?text=Work+Orders+Timeline+Screenshot)

## Features

### Core Features
- **Timeline Visualization**: Display work orders on a scalable timeline using CSS Grid
- **Multiple Zoom Levels**: Day, Week, and Month views
- **Work Center Organization**: Group work orders by work centers (companies/departments)
- **Status Indicators**: Visual status representation with color-coded bars and pills
  - Open (Blue)
  - In Progress (Purple)
  - Complete (Green)
  - Blocked (Yellow/Orange)

### CRUD Operations
- **Create**: Click any cell on the timeline to create a new work order
- **Edit**: Click any work order bar to edit its details
- **Delete**: Delete work orders via the edit drawer

### Form Validation
- Required field validation for name and dates
- Date format validation (MM.DD.YYYY)
- End date must be on or after start date
- **Overlap Detection**: Shows error if work orders overlap on the same work center

### Bonus Features
- **localStorage Persistence**: Work orders are saved to browser localStorage
- **Smooth Animations**: Fade-in animations for new work orders, slide-in drawer
- **Keyboard Navigation**: 
  - Press Enter/Space on timeline cells to create work orders
  - Press Enter/Space on work order bars to edit
  - Press Escape to close the drawer
- **Accessibility**: ARIA labels, focus management, semantic HTML

## Project Structure

```
src/app/
├── components/
│   ├── timeline/                 # Main timeline container
│   ├── timeline-header/          # Zoom controls and navigation
│   ├── timeline-grid/            # CSS Grid timeline with header
│   ├── work-center-row/          # Individual work center row
│   ├── work-order-bar/           # Work order bar component
│   └── work-order-drawer/        # Create/Edit slide-out panel
├── config/
│   └── status.config.ts          # Status colors and configuration
├── models/
│   ├── work-order.model.ts       # WorkOrder, WorkCenter interfaces
│   └── timeline.model.ts         # Timeline types
├── services/
│   └── work-order.service.ts     # Work order CRUD + localStorage
└── utils/
    └── date-calculations.ts      # Date manipulation utilities
```

## Tech Stack

- **Angular 18** with standalone components
- **TypeScript** for type safety
- **Signals** for reactive state management
- **date-fns** for date manipulation
- **SCSS** for styling
- **CSS Grid** for timeline layout

## Getting Started

### Prerequisites

- Node.js 18.19.1+ or 20.11.1+ or 22.0.0+
- npm 8.0.0+

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd naologic-angular

# Install dependencies
npm install
```

### Development

```bash
# Start the development server
npm start
# or
ng serve

# The app will be available at http://localhost:4200
```

### Build

```bash
# Build for production
npm run build
# or
ng build

# Output will be in the dist/ folder
```

## Usage

### Creating a Work Order

1. Select a zoom level (Day, Week, or Month)
2. Click on any cell in the timeline grid
3. Fill in the work order details:
   - Name (required)
   - Status (Open, In Progress, Complete, Blocked)
   - Start Date (MM.DD.YYYY)
   - End Date (MM.DD.YYYY)
4. Click "Create" to save

### Editing a Work Order

1. Click on any work order bar in the timeline
2. Modify the details in the drawer
3. Click "Save" to update

### Deleting a Work Order

1. Click on a work order bar to open the edit drawer
2. Click the trash icon in the bottom-right corner
3. Confirm the deletion

### Navigation

- Use the **Today** button to jump to the current date
- Use the **arrow buttons** to navigate forward/backward
- Switch between **Day**, **Week**, and **Month** views using the scale buttons

## Sample Data

The application comes with sample work orders across 5 work centers:

- Genesis Hardware
- Rodriques Electrics
- Konsulting Inc
- McMarrow Distribution
- Spartan Manufacturing

Sample data is loaded on first run and persisted to localStorage.

## Overlap Detection

When creating or editing a work order, the system checks for overlapping work orders on the same work center. If an overlap is detected, an error message is displayed showing which work order it conflicts with.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT
# Naologic_Challange
