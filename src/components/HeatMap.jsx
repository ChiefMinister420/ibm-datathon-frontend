"use client";
import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const EMPTY = { type: "FeatureCollection", features: [] };

export default function HeatMap({ data, pick, picking, onPick, focus }) {
  const box = useRef(null);
  const map = useRef(null);
  const pin = useRef(null);
  const latest = useRef({});
  latest.current = { data, picking, onPick };

  useEffect(() => {
    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    const m = new mapboxgl.Map({
      container: box.current,
      style: "mapbox://styles/mapbox/standard",
      config: {
        basemap: {
          lightPreset: "dusk",
          colorMotorways: "#2e89ff",
          showPedestrianRoads: false,
          show3dObjects: false,
        },
      },
      center: [-73.99059, 40.74012],
      zoom: 11.5,
    });
    map.current = m;
    m.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");

    m.on("load", () => {
      m.addSource("reports", { type: "geojson", data: latest.current.data || EMPTY });
      m.addLayer({
        id: "heat",
        type: "heatmap",
        source: "reports",
        paint: {
          "heatmap-weight": ["get", "weight"],
          "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 0, 1, 15, 3],
          "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 0, 4, 15, 40],
          "heatmap-opacity": ["interpolate", ["linear"], ["zoom"], 13, 1, 17, 0.45],
          "heatmap-color": [
            "interpolate",
            ["linear"],
            ["heatmap-density"],
            0,
            "rgba(0,0,0,0)",
            0.2,
            "rgba(0,0,0,0.18)",
            0.5,
            "rgba(0,0,0,0.6)",
            0.8,
            "#000",
            1,
            "#1f3dff",
          ],
        },
      });
      m.addLayer({
        id: "points",
        type: "circle",
        source: "reports",
        minzoom: 13,
        paint: {
          "circle-radius": 4,
          "circle-color": "#fff",
          "circle-stroke-color": "#000",
          "circle-stroke-width": 1.5,
        },
      });
    });

    m.on("click", (e) => {
      const { picking, onPick } = latest.current;
      if (picking) onPick({ lat: +e.lngLat.lat.toFixed(6), lng: +e.lngLat.lng.toFixed(6) });
    });

    return () => m.remove();
  }, []);

  useEffect(() => {
    map.current?.getSource("reports")?.setData(data || EMPTY);
  }, [data]);

  useEffect(() => {
    if (map.current) map.current.getCanvas().style.cursor = picking ? "crosshair" : "";
  }, [picking]);

  useEffect(() => {
    pin.current?.remove();
    pin.current = null;
    if (!pick || !map.current) return;
    const el = document.createElement("div");
    el.className = "map-pin";
    pin.current = new mapboxgl.Marker({ element: el })
      .setLngLat([pick.lng, pick.lat])
      .addTo(map.current);
  }, [pick]);

  useEffect(() => {
    const m = map.current;
    if (focus && m) m.flyTo({ center: [focus.lng, focus.lat], zoom: Math.max(m.getZoom(), 14) });
  }, [focus]);

  return <div ref={box} className="h-full w-full" />;
}
