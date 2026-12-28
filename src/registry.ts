import { transportTools, handleTransport } from "./modules/transport.js";
import { weatherTools, handleWeather } from "./modules/weather.js";
import { forecastTools, handleForecast } from "./modules/forecast.js";
import { fireDangerTools, handleFireDanger } from "./modules/firedanger.js";
import { floodDangerTools, handleFloodDanger } from "./modules/flooddanger.js";
import { droughtDangerTools, handleDroughtDanger } from "./modules/droughtdanger.js";
import { climateTools, handleClimate } from "./modules/climate.js";
import { geodataTools, handleGeodata } from "./modules/geodata.js";
import { companiesTools, handleCompanies } from "./modules/companies.js";
import { holidaysTools, handleHolidays } from "./modules/holidays.js";
import { parliamentTools, handleParliament } from "./modules/parliament.js";
import { avalancheTools, handleAvalanche } from "./modules/avalanche.js";
import { airqualityTools, handleAirQuality } from "./modules/airquality.js";
import { postTools, handlePost } from "./modules/post.js";
import { energyTools, handleEnergy } from "./modules/energy.js";
import { statisticsTools, handleStatistics } from "./modules/statistics.js";
import { snbTools, handleSnb } from "./modules/snb.js";
import { recyclingTools, handleRecycling } from "./modules/recycling.js";
import { newsTools, handleNews } from "./modules/news.js";
import { votingTools, handleVoting } from "./modules/voting.js";
import { damsTools, handleDams } from "./modules/dams.js";
import { hikingTools, handleHiking } from "./modules/hiking.js";
import { realEstateTools, handleRealEstate } from "./modules/realestate.js";
import { trafficTools, handleTraffic } from "./modules/traffic.js";
import { earthquakeTools, handleEarthquakes } from "./modules/earthquakes.js";
import { snowTools, handleSnow } from "./modules/snow.js";
import { pollenTools, handlePollen } from "./modules/pollen.js";
import { gwrTools, handleGwr } from "./modules/gwr.js";
import { opendataTools, handleOpendata } from "./modules/opendata.js";
import { meteoswissTools, handleMeteoswiss } from "./modules/meteoswiss.js";
import { maplayerTools, handleMaplayers } from "./modules/maplayers.js";
import { sbbDataTools, handleSbbData } from "./modules/sbbdata.js";

export type ToolHandler = (name: string, args: Record<string, unknown>) => Promise<string>;

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: object;
}

export interface ModuleEntry {
  /** One-line summary shown by --list-modules and swiss_list_modules. */
  description: string;
  tools: ToolDefinition[];
  handler: ToolHandler;
}

// Weather-module tools that live in their own files; the rest go to handleWeather.
const weatherHandlers: Record<string, ModuleEntry["handler"]> = {
  get_weather_forecast: handleForecast,
  get_fire_danger: handleFireDanger,
  get_flood_danger: handleFloodDanger,
  get_drought_danger: handleDroughtDanger,
  get_climate_normals: handleClimate,
};

export const moduleRegistry: Record<string, ModuleEntry> = {
  transport:   { description: "SBB and public transport: stations, connections, departures, arrivals", tools: transportTools, handler: handleTransport },
  weather:     {
    description: "MeteoSwiss weather forecast, current conditions and climate normals, BAFU river and lake levels, flood, drought and forest fire danger",
    tools: [...weatherTools, ...forecastTools, ...climateTools, ...fireDangerTools, ...floodDangerTools, ...droughtDangerTools],
    handler: (name, args) => (weatherHandlers[name] ?? handleWeather)(name, args),
  },
  geodata:     { description: "swisstopo geocoding, places, municipalities, solar potential", tools: geodataTools, handler: handleGeodata },
  companies:   { description: "ZEFIX commercial register: companies, cantons, legal forms", tools: companiesTools, handler: handleCompanies },
  holidays:    { description: "Public and school holidays by canton", tools: holidaysTools, handler: handleHolidays },
  parliament:  { description: "Federal and cantonal parliament: affairs, members, votes, speeches", tools: parliamentTools, handler: handleParliament },
  avalanche:   { description: "SLF avalanche bulletins and warning regions", tools: avalancheTools, handler: handleAvalanche as ToolHandler },
  airquality:  { description: "NABEL air-quality stations and legal limits", tools: airqualityTools, handler: handleAirQuality },
  post:        { description: "Swiss Post postcodes and parcel tracking", tools: postTools, handler: handlePost },
  energy:      { description: "ElCom electricity tariffs by municipality", tools: energyTools, handler: handleEnergy },
  statistics:  { description: "BFS statistics: population and datasets", tools: statisticsTools, handler: handleStatistics },
  snb:         { description: "SNB exchange rates and history", tools: snbTools, handler: handleSnb },
  recycling:   { description: "Zurich waste collection dates and types", tools: recyclingTools, handler: handleRecycling },
  news:        { description: "SRF news headlines and search", tools: newsTools, handler: handleNews },
  voting:      { description: "Swiss national popular votes since 1848 by canton and municipality, live on voting Sundays", tools: votingTools, handler: handleVoting },
  dams:        { description: "Swiss dams and reservoirs", tools: damsTools, handler: handleDams },
  hiking:      { description: "Hiking trail closures", tools: hikingTools, handler: handleHiking },
  realestate:  { description: "Property price and rent indices, real-estate datasets", tools: realEstateTools, handler: handleRealEstate },
  traffic:     { description: "ASTRA road traffic counts", tools: trafficTools, handler: handleTraffic },
  earthquakes: { description: "SED earthquakes: recent events, details, nearby search", tools: earthquakeTools, handler: handleEarthquakes as ToolHandler },
  snow:        { description: "SLF snow depth from IMIS and study-plot stations", tools: snowTools, handler: handleSnow },
  pollen:      { description: "MeteoSwiss pollen concentrations", tools: pollenTools, handler: handlePollen },
  gwr:         { description: "Federal building register (GWR): buildings and dwellings by address or EGID", tools: gwrTools, handler: handleGwr },
  opendata:    { description: "opendata.swiss catalogue: datasets, metadata, and downloads", tools: opendataTools, handler: handleOpendata },
  meteoswiss:  { description: "MeteoSwiss OGD measurements from SwissMetNet stations", tools: meteoswissTools, handler: handleMeteoswiss },
  maplayers:   { description: "geo.admin map layers: search, identify, and attribute find", tools: maplayerTools, handler: handleMaplayers },
  sbbdata:     { description: "SBB open data: station passengers, punctuality, and platform access without track crossings", tools: sbbDataTools, handler: handleSbbData },
};

export const presets: Record<string, string[]> = {
  commuter:  ["transport", "weather", "holidays"],
  outdoor:   ["weather", "avalanche", "hiking", "earthquakes", "dams", "snow", "pollen"],
  business:  ["companies", "geodata", "post", "energy", "statistics", "snb", "gwr"],
  citizen:   ["parliament", "voting", "holidays", "news"],
  minimal:   ["transport"],
  full:      Object.keys(moduleRegistry),
};

export type ActiveModule = { name: string } & ModuleEntry;

export function resolveModules(selected: Set<string> | null): ActiveModule[] {
  const names = selected ? [...selected] : Object.keys(moduleRegistry);
  return names
    .filter((n) => moduleRegistry[n])
    .map((n) => ({ name: n, ...moduleRegistry[n] }));
}
