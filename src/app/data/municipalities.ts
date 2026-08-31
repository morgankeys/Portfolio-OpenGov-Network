export interface Municipality {
  Jurisdiction_ID: string;
  Jurisdiction: string;
  State: string;
  Type: string;
  Latitude: number;
  Longitude: number;
  Population: number;
  Land_Area_Sq_Miles: number;
  Population_Density: number;
  Median_Household_Income: number;
  General_Fund_Revenue: number;
  Unemployment_Rate: number;
  Violent_Crime_Rate: number;
  Property_Crime_Rate: number;
  Total_Crime_Rate: number;
  Poverty_Rate: number;
  Bachelor_Degree_or_Higher_Pct: number;
  Median_Age: number;
  Homeownership_Rate: number;
  Bond_Rating: string;
  Government_Type: string;
  Number_of_Employees: number;
}

// Data will be fetched from GitHub at runtime
export const municipalities: Municipality[] = [];