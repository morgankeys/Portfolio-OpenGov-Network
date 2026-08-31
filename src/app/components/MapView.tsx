import { useEffect, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import { setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Municipality } from "../data/municipalities";

setWorkerUrl("https://unpkg.com/maplibre-gl@6.6.0/dist/maplibre-gl-worker.mjs");

interface MapViewProps {
  municipalities: Municipality[];
  onSelectMunicipality: (municipality: Municipality) => void;
  selectedId?: string;
}

export function MapView({ municipalities, onSelectMunicipality, selectedId }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          maptiler: {
            type: "raster",
            tiles: [
              "https://api.maptiler.com/maps/dataviz/256/{z}/{x}/{y}.png?key=4B5CGFiaZOkdfrLjNsMi"
            ],
            tileSize: 256,
            attribution: '&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            maxzoom: 19
          }
        },
        layers: [
          {
            id: "maptiler",
            type: "raster",
            source: "maptiler",
            minzoom: 0,
            maxzoom: 22
          }
        ]
      },
      center: [-98.5795, 39.8283],
      zoom: 3.5
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    // Wait for map to load before adding sources and layers
    map.current.on('load', () => {
      if (!map.current) return;

      // Add GeoJSON source with clustering enabled
      map.current.addSource('municipalities', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: []
        },
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 50
      });

      // Layer for clusters
      map.current.addLayer({
        id: 'clusters',
        type: 'circle',
        source: 'municipalities',
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': [
            'step',
            ['get', 'point_count'],
            '#3b82f6',
            10,
            '#2563eb',
            30,
            '#1e40af'
          ],
          'circle-radius': [
            'step',
            ['get', 'point_count'],
            20,
            10,
            25,
            30,
            30
          ],
          'circle-stroke-width': 2,
          'circle-stroke-color': '#ffffff'
        }
      });

      // Layer for cluster count labels
      map.current.addLayer({
        id: 'cluster-count',
        type: 'symbol',
        source: 'municipalities',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': '{point_count_abbreviated}',
          'text-size': 14
        },
        paint: {
          'text-color': '#ffffff'
        }
      });

      // Layer for unclustered points
      map.current.addLayer({
        id: 'unclustered-point',
        type: 'circle',
        source: 'municipalities',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': '#3b82f6',
          'circle-radius': 8,
          'circle-stroke-width': 3,
          'circle-stroke-color': '#ffffff'
        }
      });

      // Click event for clusters - zoom in
      map.current.on('click', 'clusters', (e) => {
        if (!map.current) return;
        const features = map.current.queryRenderedFeatures(e.point, {
          layers: ['clusters']
        });
        if (features.length === 0) return;

        const coordinates = (features[0].geometry as any).coordinates;
        const pointCount = features[0].properties?.point_count;
        
        console.log('Cluster clicked at:', coordinates, 'with', pointCount, 'points');
        
        // Calculate zoom level based on cluster size
        const currentZoom = map.current.getZoom();
        let zoomLevel = currentZoom + 2;
        
        // Zoom more for larger clusters
        if (pointCount > 100) {
          zoomLevel = currentZoom + 3;
        } else if (pointCount > 50) {
          zoomLevel = currentZoom + 2.5;
        }
        
        // Cap at max zoom
        zoomLevel = Math.min(zoomLevel, 15);

        console.log('Zooming from', currentZoom, 'to', zoomLevel);

        map.current.easeTo({
          center: coordinates,
          zoom: zoomLevel,
          duration: 1000
        });
      });

      // Click event for individual points
      map.current.on('click', 'unclustered-point', (e) => {
        if (!e.features || e.features.length === 0) return;
        const municipalityId = e.features[0].properties?.id;
        const municipality = municipalities.find(m => m.Jurisdiction_ID === municipalityId);
        if (municipality) {
          onSelectMunicipality(municipality);
        }
      });

      // Hover effects for clusters
      map.current.on('mouseenter', 'clusters', () => {
        if (map.current) {
          map.current.getCanvas().style.cursor = 'pointer';
        }
      });

      map.current.on('mouseleave', 'clusters', () => {
        if (map.current) {
          map.current.getCanvas().style.cursor = '';
        }
      });

      // Hover effects and popup for individual points
      let popup: maplibregl.Popup | null = null;

      map.current.on('mouseenter', 'unclustered-point', (e) => {
        if (!map.current || !e.features || e.features.length === 0) return;
        
        map.current.getCanvas().style.cursor = 'pointer';

        const municipalityId = e.features[0].properties?.id;
        const municipality = municipalities.find(m => m.Jurisdiction_ID === municipalityId);
        
        if (municipality) {
          const coordinates = (e.features[0].geometry as any).coordinates.slice();
          
          popup = new maplibregl.Popup({
            closeButton: false,
            offset: 15
          })
            .setLngLat(coordinates)
            .setHTML(`
              <div style="padding: 4px;">
                <strong>${municipality.Jurisdiction}, ${municipality.State}</strong><br/>
                <span style="font-size: 12px; color: #64748b;">Pop: ${municipality.Population.toLocaleString()}</span>
              </div>
            `)
            .addTo(map.current);
        }
      });

      map.current.on('mouseleave', 'unclustered-point', () => {
        if (map.current) {
          map.current.getCanvas().style.cursor = '';
        }
        if (popup) {
          popup.remove();
          popup = null;
        }
      });
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Update GeoJSON data when municipalities change
  useEffect(() => {
    if (!map.current) return;

    const updateData = () => {
      if (!map.current) return;
      
      const source = map.current.getSource('municipalities') as maplibregl.GeoJSONSource;
      if (!source) return;

      const geojson: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: municipalities.map(m => ({
          type: 'Feature',
          geometry: {
            type: 'Point',
            coordinates: [m.Longitude, m.Latitude]
          },
          properties: {
            id: m.Jurisdiction_ID,
            name: m.Jurisdiction,
            state: m.State,
            population: m.Population,
            generalFundRevenue: m.General_Fund_Revenue
          }
        }))
      };

      source.setData(geojson);
    };

    // If style is already loaded, update immediately
    if (map.current.isStyleLoaded()) {
      updateData();
    } else {
      // Otherwise wait for style to load
      map.current.once('load', updateData);
    }
  }, [municipalities]);

  // Update selected marker styling
  useEffect(() => {
    if (!map.current || !map.current.isStyleLoaded()) return;

    // Update paint property to highlight selected point
    map.current.setPaintProperty('unclustered-point', 'circle-color', [
      'case',
      ['==', ['get', 'id'], selectedId || ''],
      '#ef4444',
      '#3b82f6'
    ]);

    map.current.setPaintProperty('unclustered-point', 'circle-radius', [
      'case',
      ['==', ['get', 'id'], selectedId || ''],
      10,
      8
    ]);
  }, [selectedId]);

  // Fly to selected municipality when selected from the list
  useEffect(() => {
    if (!map.current || !selectedId) return;
    const municipality = municipalities.find(m => m.Jurisdiction_ID === selectedId);
    if (!municipality) return;

    const fly = () => {
      map.current?.flyTo({
        center: [municipality.Longitude, municipality.Latitude],
        zoom: Math.max(map.current?.getZoom() ?? 0, 10),
        duration: 800,
      });
    };

    if (map.current.isStyleLoaded()) {
      fly();
    } else {
      map.current.once('load', fly);
    }
  }, [selectedId]);

  return (
    <>
      <div ref={mapContainer} className="w-full h-full" />
      <style>{`
        .maplibregl-popup-content {
          padding: 8px;
          border-radius: 8px;
          box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
        }
        
        .maplibregl-popup-tip {
          border-top-color: white;
        }
        
        .maplibregl-ctrl-group {
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        }
        
        .maplibregl-ctrl-group button {
          width: 32px;
          height: 32px;
        }
      `}</style>
    </>
  );
}