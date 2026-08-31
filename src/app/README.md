# US Municipal Government Explorer

A map-based exploration tool for US local governments that allows users to search, filter, and explore municipalities across the United States.

## Features

- **Interactive Map**: MapLibre GL with OpenStreetMap tiles and clustered markers for 46,000+ municipalities
- **Search & Filter**: Text search with dual range sliders for population and general fund revenue
- **Data Visualization**: Sparklines showing data distribution for filtered ranges
- **Sortable Lists**: View all governments sorted by name, population, or revenue
- **Detailed Views**: Click on any municipality to see comprehensive data including:
  - Population and demographics
  - General fund revenue and financial metrics
  - Education and economic indicators
  - Crime statistics
  - Government operations

## Setup

### Data Configuration

The application fetches municipality data from GitHub at runtime. To configure your data source:

1. Upload your `municipal_data.json` file to a GitHub repository
2. Open `/App.tsx` and update the GitHub URL on line 24:

```typescript
const response = await fetch(
  'https://raw.githubusercontent.com/YOUR_USERNAME/YOUR_REPO/main/municipal_data.json'
);
```

Replace:
- `YOUR_USERNAME` with your GitHub username
- `YOUR_REPO` with your repository name
- `main` with your branch name if different

### Data Format

The application expects JSON data with the following structure for each municipality:

```json
{
  "Jurisdiction_ID": "CA-CITY-0001",
  "Jurisdiction": "Palo Alto",
  "State": "CA",
  "Type": "City",
  "Latitude": 37.4419,
  "Longitude": -122.143,
  "Population": 65910,
  "Land_Area_Sq_Miles": 17.5,
  "Population_Density": 3766.3,
  "Median_Household_Income": 110195,
  "General_Fund_Revenue": 80492609,
  "Unemployment_Rate": 6.5,
  "Violent_Crime_Rate": 390,
  "Property_Crime_Rate": 2996,
  "Total_Crime_Rate": 3386,
  "Poverty_Rate": 3.0,
  "Bachelor_Degree_or_Higher_Pct": 65.9,
  "Median_Age": 35.1,
  "Homeownership_Rate": 53.9,
  "Bond_Rating": "A+",
  "Government_Type": "Council-Manager",
  "Number_of_Employees": 510
}
```

## Technologies Used

- **React** with TypeScript
- **MapLibre GL** for interactive maps
- **Recharts** for data visualizations
- **Tailwind CSS** for styling
- **Lucide React** for icons

## Layout

- **Left Panel** (400px max width): Search and filtering controls with municipality list
- **Main View**: Interactive map with clustered markers
- **Detail Overlay**: Slides up from bottom when a municipality is selected
