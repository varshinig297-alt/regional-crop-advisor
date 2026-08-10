export interface UserInputForm {
  region: string;
  soilType: string;
  soilPh: number | string;
  season: string;
  locationName: string;
  nitrogen?: string | number;
  phosphorus?: string | number;
  potassium?: string | number;
}

export interface WeatherInfo {
  location: string;
  lat?: number;
  lon?: number;
  temperatureC: number;
  humidity: number;
  precipitationMm: number;
  rainProbabilityPercent: number;
  windSpeedKmh: number;
  weatherCondition: string;
  weatherCode: number;
  timestamp: string;
}

export interface CropRule {
  id: string;
  name: string;
  category: string;
  soilTypes: string[];
  seasons: string[];
  minPh: number;
  maxPh: number;
  regions: string[];
  durationDays: string;
  waterRequirement: string;
  description: string;
  tips: string;
}

export interface FertilizerSuggestion {
  phStatus: string;
  rangeName: string;
  primaryRecommendation: string;
  dosage: string;
  reasoning: string;
  additions: string[];
  soilSpecificAdvice: string;
}

export interface IrrigationAdvice {
  action: string;
  reason: string;
  urgency: string;
  tips: string;
}

export interface PestInfo {
  name: string;
  type: string;
  symptoms: string;
  prevention: string;
  organicTreatment: string;
  chemicalTreatment: string;
}

export interface RecommendationReport {
  id: string;
  timestamp: string;
  inputs: UserInputForm;
  logicExplanation: string;
  recommendedCrops: CropRule[];
  fertilizerSuggestion: FertilizerSuggestion;
  irrigationAdvice: IrrigationAdvice;
  weather: WeatherInfo;
  cropPestInfo: Record<string, PestInfo[]>;
}
