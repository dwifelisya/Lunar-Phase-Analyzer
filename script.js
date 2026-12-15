// Mobile navigation
const button = document.getElementById('menu');
const nav = document.getElementById('nav');
if (button && nav) {
  button.addEventListener('click', () => nav.classList.toggle('open'));
  nav.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => nav.classList.remove('open'))
  );
}

// Three-dimensional lunar surface, using the same equirectangular texture as the GUI.
(function initLunarVisualization() {
  const container = document.getElementById('moonCanvas');
  if (!container || !window.THREE) return;

  let renderer, scene, camera, controls;
  let animationFrame = null;

  try {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 3.65);

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'low-power'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.65;
    controls.maxDistance = 5.5;
    controls.rotateSpeed = 0.55;
    controls.zoomSpeed = 0.75;

    scene.add(new THREE.AmbientLight(0xffffff, 0.48));

    const sunlight = new THREE.DirectionalLight(0xfff5e8, 2.15);
    sunlight.position.set(-4.5, 1.1, 5);
    scene.add(sunlight);

    const moonGeometry = new THREE.SphereGeometry(1.12, 112, 112);
    const fallbackMaterial = new THREE.MeshPhongMaterial({
      color: 0xc9c5bf,
      shininess: 2
    });
    const moon = new THREE.Mesh(moonGeometry, fallbackMaterial);
    scene.add(moon);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
      'assets/moon_texture.jpg.webp',
      texture => {
        texture.encoding = THREE.sRGBEncoding;
        texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        moon.material.dispose();
        moon.material = new THREE.MeshPhongMaterial({
          map: texture,
          color: 0xd8d4ce,
          shininess: 2,
          specular: new THREE.Color(0x171717)
        });
        render();
      },
      undefined,
      () => {
        container.setAttribute('aria-label',
          'Bola Bulan 3D; tekstur permukaan gagal dimuat. Periksa folder assets.');
      }
    );

    function render() {
      if (!renderer || !container.clientWidth || !container.clientHeight) return;
      renderer.render(scene, camera);
    }

    controls.addEventListener('change', render);

    function resize() {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      render();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    window.addEventListener('pagehide', () => {
      observer.disconnect();
      controls.dispose();
      renderer.dispose();
    }, { once: true });
  } catch (error) {
    console.error('Moon visualization could not be initialized:', error);
    container.innerHTML =
      '<p class="muted moon-fallback">Visualisasi 3D tidak dapat dimuat pada browser ini.</p>';
  }
})();
