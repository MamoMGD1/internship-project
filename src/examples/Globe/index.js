/* eslint-disable no-console */
/**
=========================================================
* Soft UI Dashboard PRO React - v4.0.3
=========================================================

* Product Page: https://www.creative-tim.com/product/soft-ui-dashboard-pro-react
* Copyright 2024 Creative Tim (https://www.creative-tim.com)

Coded by www.creative-tim.com

 =========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

import { useEffect, useRef } from "react";

// prop-types is a library for typechecking of props
import PropTypes from "prop-types";

// threejs components
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

import SoftBox from "components/SoftBox";

function Globe({ canvasStyle = {}, ...rest }) {
  const globeRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    let animationFrameId;
    let renderer;
    let orbitControls;
    let isCancelled = false;

    function createGlobe() {
      const container = globeRef.current;
      const canvas = canvasRef.current;

      const globeRadius = 100;
      const globeWidth = 4098 / 2;
      const globeHeight = 1968 / 2;

      function convertFlatCoordsToSphereCoords(x, y) {
        let latitude = ((x - globeWidth) / globeWidth) * -180;
        let longitude = ((y - globeHeight) / globeHeight) * -90;
        latitude = (latitude * Math.PI) / 180;
        longitude = (longitude * Math.PI) / 180;
        const radius = Math.cos(longitude) * globeRadius;

        return {
          x: Math.cos(latitude) * radius,
          y: Math.sin(longitude) * globeRadius,
          z: Math.sin(latitude) * radius,
        };
      }

      function makeMagic(points) {
        if (isCancelled || !container || !canvas) {
          return;
        }

        const { width, height } = container.getBoundingClientRect();

        // 1. Setup scene
        const scene = new THREE.Scene();
        // 2. Setup camera
        const camera = new THREE.PerspectiveCamera(45, width / height);
        // 3. Setup renderer
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
        });
        renderer.setSize(width, height);
        // 4. Add points to canvas.
        const positions = [];
        const pointMaterial = new THREE.MeshBasicMaterial({
          color: "#989db5",
        });

        // eslint-disable-next-line no-restricted-syntax
        for (const point of points) {
          const { x, y, z } = convertFlatCoordsToSphereCoords(point.x, point.y, width, height);

          if (x && y && z) {
            positions.push(x, y, z);
          }
        }

        const mergedGeometry = new THREE.BufferGeometry();
        mergedGeometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));

        const globeShape = new THREE.Points(mergedGeometry, pointMaterial);
        scene.add(globeShape);

        container.classList.add("peekaboo");

        // Setup orbital controls
        orbitControls = new OrbitControls(camera, canvas);
        orbitControls.enableKeys = false;
        orbitControls.enablePan = false;
        orbitControls.enableZoom = false;
        orbitControls.enableDamping = false;
        orbitControls.enableRotate = true;
        orbitControls.autoRotate = true;
        camera.position.z = -265;

        function animate() {
          if (isCancelled) {
            return;
          }

          // orbitControls.autoRotate is enabled so orbitControls.update
          // must be called inside animation loop.
          orbitControls.update();
          animationFrameId = requestAnimationFrame(animate);
          renderer.render(scene, camera);
        }
        animate();
      }

      function hasWebGL() {
        const testCanvas = document.createElement("canvas");

        return !!(
          window.WebGLRenderingContext &&
          (testCanvas.getContext("webgl") || testCanvas.getContext("experimental-webgl"))
        );
      }

      function init() {
        if (hasWebGL()) {
          window
            .fetch(
              "https://raw.githubusercontent.com/creativetimofficial/public-assets/master/soft-ui-dashboard-pro/assets/js/points.json"
            )
            .then((response) => response.json())
            .then((data) => {
              if (!isCancelled) {
                makeMagic(data.points);
              }
            });
        }
      }

      return navigator.onLine
        ? init()
        : console.error(
          "Globe component can't load its data, please make sure that you're connected to the internet."
        );
    }

    createGlobe();

    return () => {
      isCancelled = true;

      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }

      if (orbitControls) {
        orbitControls.dispose();
      }

      if (renderer) {
        renderer.dispose();
      }
    };
  }, []);

  return (
    <SoftBox ref={globeRef} {...rest}>
      <canvas
        ref={canvasRef}
        width="700"
        height="600"
        style={{ outline: "none", ...canvasStyle }}
      />
    </SoftBox>
  );
}


// Typechecking props for the Globe
Globe.propTypes = {
  canvasStyle: PropTypes.objectOf(PropTypes.any),
};

export default Globe;
