(function () {
  "use strict";

  /* =========================================================
     0. POSTER SCALING, MOBILE MODE & PRINT CONTROLS
     ========================================================= */
  var BASE_W = 1414;
  var BASE_H = 2000;
  var shell = document.getElementById("scaleShell");
  var posterPage = document.getElementById("posterPage");
  var btnPrint = document.getElementById("btnPrint");
  var btnZoom = document.getElementById("btnZoom");
  var btnMobileMode = document.getElementById("btnMobileMode");
  var btnResetView = document.getElementById("btnResetView");

  var isActualSize = false;
  var isMobileReader = false;

  function updatePosterScale() {
    if (isMobileReader) {
      posterPage.style.transform = "";
      shell.style.width = "";
      shell.style.height = "";
      if (mainPyramidViewer) mainPyramidViewer.resize();
      return;
    }

    if (isActualSize) {
      posterPage.style.transform = "scale(1)";
      shell.style.width = BASE_W + "px";
      shell.style.height = BASE_H + "px";
      return;
    }

    var vw = window.innerWidth || document.documentElement.clientWidth;
    var pad = vw <= 520 ? 16 : 32;
    var availW = Math.max(280, vw - pad);
    var scale = Math.min(1, availW / BASE_W);
    posterPage.style.transform = "scale(" + scale + ")";
    shell.style.width = Math.round(BASE_W * scale) + "px";
    shell.style.height = Math.round(BASE_H * scale) + "px";
  }

  btnZoom.addEventListener("click", function () {
    if (isMobileReader) {
      setMobileReader(false);
    }
    isActualSize = !isActualSize;
    document.documentElement.classList.toggle("actual-size", isActualSize);
    document.body.classList.toggle("actual-size", isActualSize);
    btnZoom.setAttribute("aria-pressed", String(isActualSize));
    btnZoom.textContent = isActualSize ? "화면 맞춤" : "원본 크기";
    updatePosterScale();
  });

  function setMobileReader(enabled) {
    isMobileReader = enabled;
    document.body.classList.toggle("mobile-reader", isMobileReader);
    btnMobileMode.setAttribute("aria-pressed", String(isMobileReader));
    btnMobileMode.textContent = isMobileReader ? "포스터 전체 보기" : "모바일 카드 보기";
    if (isMobileReader && isActualSize) {
      isActualSize = false;
      document.documentElement.classList.remove("actual-size");
      document.body.classList.remove("actual-size");
      btnZoom.setAttribute("aria-pressed", "false");
      btnZoom.textContent = "원본 크기";
    }
    updatePosterScale();
    setTimeout(function () {
      if (mainPyramidViewer) mainPyramidViewer.resize();
    }, 60);
  }

  btnMobileMode.addEventListener("click", function () {
    setMobileReader(!isMobileReader);
  });

  window.addEventListener("resize", updatePosterScale);
  window.addEventListener("orientationchange", updatePosterScale);
  updatePosterScale();

  /* =========================================================
     1. 2D SIERPINSKI TRIANGLE STEPS & CONCEPT DIAGRAM (SVG)
     ========================================================= */
  function collectSierpinskiTriangles(x1, y1, x2, y2, x3, y3, depth, out) {
    if (depth === 0) {
      out.push([x1, y1, x2, y2, x3, y3]);
      return;
    }
    var mx12 = (x1 + x2) / 2, my12 = (y1 + y2) / 2;
    var mx23 = (x2 + x3) / 2, my23 = (y2 + y3) / 2;
    var mx31 = (x3 + x1) / 2, my31 = (y3 + y1) / 2;
    collectSierpinskiTriangles(x1, y1, mx12, my12, mx31, my31, depth - 1, out);
    collectSierpinskiTriangles(mx12, my12, x2, y2, mx23, my23, depth - 1, out);
    collectSierpinskiTriangles(mx31, my31, mx23, my23, x3, y3, depth - 1, out);
  }

  function renderSierpinskiStepSVG(containerId, depth) {
    var el = document.getElementById(containerId);
    if (!el) return;
    var w = 112, h = 92;
    var topX = w / 2, topY = 6;
    var side = 94;
    var triH = side * Math.sqrt(3) / 2;
    var leftX = topX - side / 2, leftY = topY + triH;
    var rightX = topX + side / 2, rightY = topY + triH;

    var tris = [];
    collectSierpinskiTriangles(topX, topY, leftX, leftY, rightX, rightY, depth, tris);

    var gradId = "sg-" + depth;
    var paths = tris.map(function (t) {
      return '<polygon points="' +
        t[0].toFixed(2) + "," + t[1].toFixed(2) + " " +
        t[2].toFixed(2) + "," + t[3].toFixed(2) + " " +
        t[4].toFixed(2) + "," + t[5].toFixed(2) +
        '" fill="url(#' + gradId + ')" stroke="#0f2554" stroke-opacity="0.22" stroke-width="' +
        (depth >= 3 ? "0.45" : "0.9") + '"/>';
    }).join("");

    el.innerHTML =
      '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true">' +
      '<defs><linearGradient id="' + gradId + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#38bdf8"/>' +
      '<stop offset="52%" stop-color="#2563eb"/>' +
      '<stop offset="100%" stop-color="#1e3a8a"/>' +
      "</linearGradient></defs>" +
      paths +
      "</svg>";
  }

  [0, 1, 2, 3].forEach(function (lv) {
    renderSierpinskiStepSVG("s2d-" + lv, lv);
  });

  // Concept diagram (Right panel): Sierpinski triangle + 1:2 similarity highlight
  var conceptHighlightCorner = 2; // 0: top, 1: bottom-left, 2: bottom-right
  function renderConceptDiagram() {
    var el = document.getElementById("conceptDiagramSvg");
    if (!el) return;
    var w = 244, h = 212;
    var side = 204;
    var triH = side * Math.sqrt(3) / 2;
    var topX = 112, topY = 18;
    var leftX = topX - side / 2, leftY = topY + triH;
    var rightX = topX + side / 2, rightY = topY + triH;

    var mxTL = (topX + leftX) / 2, myTL = (topY + leftY) / 2;
    var mxTR = (topX + rightX) / 2, myTR = (topY + rightY) / 2;
    var mxLR = (leftX + rightX) / 2, myLR = (leftY + rightY) / 2;

    var subCorners = [
      [topX, topY, mxTL, myTL, mxTR, myTR],
      [mxTL, myTL, leftX, leftY, mxLR, myLR],
      [mxTR, myTR, mxLR, myLR, rightX, rightY]
    ];

    var allPolys = [];
    subCorners.forEach(function (c, idx) {
      var list = [];
      collectSierpinskiTriangles(c[0], c[1], c[2], c[3], c[4], c[5], 2, list);
      var isHl = idx === conceptHighlightCorner;
      list.forEach(function (t) {
        allPolys.push(
          '<polygon points="' +
            t[0].toFixed(1) + "," + t[1].toFixed(1) + " " +
            t[2].toFixed(1) + "," + t[3].toFixed(1) + " " +
            t[4].toFixed(1) + "," + t[5].toFixed(1) +
          '" fill="' + (isHl ? "url(#conceptHlGrad)" : "url(#conceptBaseGrad)") +
          '" stroke="#0f2554" stroke-opacity="0.22" stroke-width="0.6"/>'
        );
      });
    });

    var hlC = subCorners[conceptHighlightCorner];
    var hlOutline =
      '<polygon points="' +
      hlC[0].toFixed(1) + "," + hlC[1].toFixed(1) + " " +
      hlC[2].toFixed(1) + "," + hlC[3].toFixed(1) + " " +
      hlC[4].toFixed(1) + "," + hlC[5].toFixed(1) +
      '" fill="none" stroke="#0284c7" stroke-width="2.6" stroke-dasharray="5 3"/>';

    // Bracket pointing to the right 1/2 height
    var bracket =
      '<path d="M222 ' + myTR.toFixed(1) + ' H230 V' + rightY.toFixed(1) + ' H222" fill="none" stroke="#1d4ed8" stroke-width="1.8" stroke-linecap="round"/>' +
      '<text x="234" y="' + ((myTR + rightY) / 2 + 4).toFixed(1) + '" font-size="11" font-weight="800" fill="#1d4ed8">½</text>' +
      '<line x1="' + leftX.toFixed(1) + '" y1="' + (leftY + 11).toFixed(1) + '" x2="' + rightX.toFixed(1) + '" y2="' + (rightY + 11).toFixed(1) + '" stroke="#64748b" stroke-width="1.4" stroke-dasharray="3 3"/>' +
      '<line x1="' + mxLR.toFixed(1) + '" y1="' + (leftY + 7).toFixed(1) + '" x2="' + mxLR.toFixed(1) + '" y2="' + (leftY + 15).toFixed(1) + '" stroke="#1d4ed8" stroke-width="2"/>' +
      '<text x="' + ((leftX + mxLR) / 2).toFixed(1) + '" y="' + (leftY + 23).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#475569">1/2</text>' +
      '<text x="' + ((mxLR + rightX) / 2).toFixed(1) + '" y="' + (leftY + 23).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1d4ed8">1/2</text>';

    el.innerHTML =
      '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">' +
      "<defs>" +
      '<linearGradient id="conceptBaseGrad" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#3b82f6"/>' +
      '<stop offset="100%" stop-color="#1e3a8a"/>' +
      "</linearGradient>" +
      '<linearGradient id="conceptHlGrad" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#38bdf8"/>' +
      '<stop offset="100%" stop-color="#0284c7"/>' +
      "</linearGradient>" +
      "</defs>" +
      allPolys.join("") +
      hlOutline +
      bracket +
      "</svg>";
  }

  renderConceptDiagram();
  document.getElementById("conceptDiagramBox").addEventListener("click", function () {
    conceptHighlightCorner = (conceptHighlightCorner + 1) % 3;
    renderConceptDiagram();
  });

  /* =========================================================
     2. THREE.JS 3D INTERACTIVE SIERPINSKI PYRAMID
     ========================================================= */
  var currentPyramidLevel = 3; // Default 3단계 = 64 tetrahedra (matches poster & print)
  var isTreeGlow = false;
  var isAutoRotate = true;

  var CRYSTAL_COLORS = [
    new THREE.Color(0x0284c7), // deep cyan-cerulean
    new THREE.Color(0x1d4ed8), // rich royal cobalt
    new THREE.Color(0x0891b2), // jewel teal-cyan
    new THREE.Color(0x4f46e5), // crystal indigo-violet
    new THREE.Color(0x1e3a8a), // deep sapphire
    new THREE.Color(0x0ea5e9), // vivid sky crystal
    new THREE.Color(0x6366f1), // amethyst periwinkle
    new THREE.Color(0x2563eb)  // vivid blue
  ];

  var TREE_GLOW_COLORS = [
    new THREE.Color(0x0891b2), // deep aurora cyan
    new THREE.Color(0x059669), // rich emerald pine
    new THREE.Color(0x0284c7), // vivid ocean sky
    new THREE.Color(0x6d28d9), // deep jewel violet
    new THREE.Color(0x1d4ed8), // luminous cobalt
    new THREE.Color(0x0d9488), // jewel teal
    new THREE.Color(0x4f46e5), // indigo glow
    new THREE.Color(0x0ea5e9)  // bright cyan accent
  ];

  function createGlowTexture() {
    var c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.3, "rgba(186,230,253,0.85)");
    g.addColorStop(0.65, "rgba(56,189,248,0.28)");
    g.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    var tex = new THREE.CanvasTexture(c);
    return tex;
  }

  var sharedGlowTex = typeof THREE !== "undefined" ? createGlowTexture() : null;

  function buildSierpinskiTetraGroup(level, treeGlowMode) {
    var group = new THREE.Group();

    // Regular tetrahedron sitting flat on horizontal plane
    var R = 2.08;
    var H = Math.sqrt(2) * R; // ~2.94
    var baseY = -1.22;
    var apexY = baseY + H;

    // 3 base vertices arranged so front edge faces viewer slightly angled
    var angles = [Math.PI / 6, Math.PI / 6 + (2 * Math.PI) / 3, Math.PI / 6 + (4 * Math.PI) / 3];
    var v0 = new THREE.Vector3(0, apexY, 0);
    var v1 = new THREE.Vector3(R * Math.cos(angles[0]), baseY, R * Math.sin(angles[0]));
    var v2 = new THREE.Vector3(R * Math.cos(angles[1]), baseY, R * Math.sin(angles[1]));
    var v3 = new THREE.Vector3(R * Math.cos(angles[2]), baseY, R * Math.sin(angles[2]));

    var tets = [];
    function subdivide(a, b, c, d, dep) {
      if (dep === 0) {
        tets.push([a, b, c, d]);
        return;
      }
      var ab = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      var ac = new THREE.Vector3().addVectors(a, c).multiplyScalar(0.5);
      var ad = new THREE.Vector3().addVectors(a, d).multiplyScalar(0.5);
      var bc = new THREE.Vector3().addVectors(b, c).multiplyScalar(0.5);
      var bd = new THREE.Vector3().addVectors(b, d).multiplyScalar(0.5);
      var cd = new THREE.Vector3().addVectors(c, d).multiplyScalar(0.5);

      subdivide(a, ab, ac, ad, dep - 1);
      subdivide(ab, b, bc, bd, dep - 1);
      subdivide(ac, bc, c, cd, dep - 1);
      subdivide(ad, bd, cd, d, dep - 1);
    }

    subdivide(v0, v1, v2, v3, level);

    var positions = [];
    var colors = [];
    var edgePositions = [];
    var sparkPositions = [];

    var palette = treeGlowMode ? TREE_GLOW_COLORS : CRYSTAL_COLORS;
    var tmpColor = new THREE.Color();

    // Ensure outward winding for each face using tetrahedron centroid
    function pushFace(pA, pB, pC, centroid, faceColor) {
      var ab = new THREE.Vector3().subVectors(pB, pA);
      var ac = new THREE.Vector3().subVectors(pC, pA);
      var n = new THREE.Vector3().crossVectors(ab, ac);
      var toOut = new THREE.Vector3().subVectors(pA, centroid);
      if (n.dot(toOut) < 0) {
        positions.push(pA.x, pA.y, pA.z, pC.x, pC.y, pC.z, pB.x, pB.y, pB.z);
      } else {
        positions.push(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z, pC.x, pC.y, pC.z);
      }
      for (var k = 0; k < 3; k++) {
        colors.push(faceColor.r, faceColor.g, faceColor.b);
      }
    }

    function pushEdge(pA, pB) {
      edgePositions.push(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z);
    }

    tets.forEach(function (t, idx) {
      var a = t[0], b = t[1], c = t[2], d = t[3];
      var center = new THREE.Vector3()
        .add(a).add(b).add(c).add(d)
        .multiplyScalar(0.25);

      // Height ratio 0..1 for subtle luminous gradient from base to apex
      var hRatio = Math.max(0, Math.min(1, (center.y - baseY) / H));

      var faces = [
        [a, b, c],
        [a, c, d],
        [a, d, b],
        [b, d, c]
      ];

      faces.forEach(function (f, fi) {
        var cIdx = (idx * 3 + fi * 2) % palette.length;
        tmpColor.copy(palette[cIdx]);
        // Give each face distinct crystalline facet contrast (shadow / mid / highlight) without washing out
        if (fi === 0) {
          tmpColor.lerp(new THREE.Color(0x38bdf8), 0.16 + hRatio * 0.12);
        } else if (fi === 1) {
          tmpColor.lerp(new THREE.Color(0x1e1b4b), 0.14);
        } else if (fi === 2) {
          tmpColor.lerp(new THREE.Color(0x6366f1), 0.12);
        } else {
          tmpColor.lerp(new THREE.Color(0x0f172a), 0.25);
        }
        pushFace(f[0], f[1], f[2], center, tmpColor);
      });

      // 6 crisp edges
      pushEdge(a, b); pushEdge(a, c); pushEdge(a, d);
      pushEdge(b, c); pushEdge(c, d); pushEdge(d, b);

      // Apex sparkle points for Tree Glow mode
      if (treeGlowMode && (level <= 3 || idx % 2 === 0)) {
        sparkPositions.push(a.x, a.y + 0.02, a.z);
      }
    });

    var geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geom.computeVertexNormals();

    var mat = new THREE.MeshPhongMaterial({
      vertexColors: true,
      flatShading: true,
      shininess: treeGlowMode ? 72 : 46,
      specular: new THREE.Color(treeGlowMode ? 0x7dd3fc : 0x60a5fa),
      emissive: new THREE.Color(treeGlowMode ? 0x0c4a6e : 0x0f172a),
      emissiveIntensity: treeGlowMode ? 0.22 : 0.08,
      transparent: false
    });

    var mesh = new THREE.Mesh(geom, mat);
    group.add(mesh);

    var edgeGeom = new THREE.BufferGeometry();
    edgeGeom.setAttribute("position", new THREE.Float32BufferAttribute(edgePositions, 3));
    var edgeMat = new THREE.LineBasicMaterial({
      color: treeGlowMode ? 0xbae6fd : 0x0f2554,
      transparent: true,
      opacity: level >= 4 ? 0.42 : 0.62
    });
    var edges = new THREE.LineSegments(edgeGeom, edgeMat);
    group.add(edges);

    if (treeGlowMode && sparkPositions.length > 0 && sharedGlowTex) {
      var pGeom = new THREE.BufferGeometry();
      pGeom.setAttribute("position", new THREE.Float32BufferAttribute(sparkPositions, 3));
      var pMat = new THREE.PointsMaterial({
        size: level >= 3 ? 0.26 : 0.38,
        map: sharedGlowTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color: 0xfef9c3
      });
      var sparks = new THREE.Points(pGeom, pMat);
      group.add(sparks);

      // Crown star at very top apex
      var topGeom = new THREE.BufferGeometry();
      topGeom.setAttribute("position", new THREE.Float32BufferAttribute([0, apexY + 0.08, 0], 3));
      var topMat = new THREE.PointsMaterial({
        size: 0.72,
        map: sharedGlowTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color: 0xfde047
      });
      group.add(new THREE.Points(topGeom, topMat));
    }

    return group;
  }

  function createPyramidViewer(container, options) {
    if (typeof THREE === "undefined" || !container) return null;

    var scene = new THREE.Scene();
    var width = container.clientWidth || 680;
    var height = container.clientHeight || 540;

    var camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    var defaultCamPos = new THREE.Vector3(0.45, 1.48, 7.15);
    camera.position.copy(defaultCamPos);

    var renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Balanced crisp studio lighting (high contrast, zero washout)
    var hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.58);
    scene.add(hemi);

    var keyLight = new THREE.DirectionalLight(0xffffff, 0.78);
    keyLight.position.set(5.5, 7.5, 6.0);
    scene.add(keyLight);

    var rimLight = new THREE.DirectionalLight(0x38bdf8, 0.48);
    rimLight.position.set(-6.0, 2.5, -4.5);
    scene.add(rimLight);

    var fillLight = new THREE.DirectionalLight(0x6366f1, 0.32);
    fillLight.position.set(-3.5, -2.5, 4.5);
    scene.add(fillLight);

    var controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 3.8;
    controls.maxDistance = 12.0;
    controls.target.set(0, 0.22, 0);
    controls.autoRotate = options && options.autoRotate !== undefined ? options.autoRotate : true;
    controls.autoRotateSpeed = 1.15;

    var rootGroup = new THREE.Group();
    scene.add(rootGroup);

    var pyramidObj = null;
    function setModel(level, treeGlow) {
      if (pyramidObj) {
        rootGroup.remove(pyramidObj);
        pyramidObj.traverse(function (child) {
          if (child.geometry) child.geometry.dispose();
          if (child.material) child.material.dispose();
        });
      }
      pyramidObj = buildSierpinskiTetraGroup(level, treeGlow);
      // Slight elegant default angle showing symmetry & internal voids
      pyramidObj.rotation.y = 0.34;
      rootGroup.add(pyramidObj);
      renderer.render(scene, camera);
    }

    var rafId = null;
    var disposed = false;
    function animate() {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }

    setModel(currentPyramidLevel, isTreeGlow);
    animate();

    return {
      setModel: setModel,
      setAutoRotate: function (val) {
        controls.autoRotate = val;
      },
      resetCamera: function () {
        camera.position.copy(defaultCamPos);
        controls.target.set(0, 0.22, 0);
        if (pyramidObj) pyramidObj.rotation.y = 0.34;
        controls.update();
        renderer.render(scene, camera);
      },
      resize: function () {
        if (disposed) return;
        var w = container.clientWidth || 680;
        var h = container.clientHeight || 540;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        renderer.render(scene, camera);
      },
      snapshotDataURL: function () {
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL("image/png");
      },
      dispose: function () {
        disposed = true;
        if (rafId) cancelAnimationFrame(rafId);
        controls.dispose();
        renderer.dispose();
      }
    };
  }

  var pyramidWrap = document.getElementById("pyramidCanvasWrap");
  var pyramidPrintImg = document.getElementById("pyramidPrintImg");
  var mainPyramidViewer = createPyramidViewer(pyramidWrap, { autoRotate: isAutoRotate });

  function updatePyramidStatsUI(lv) {
    var count = Math.pow(4, lv);
    var denom = Math.pow(2, lv);
    var sup = ["⁰", "¹", "²", "³", "⁴"][lv] || lv;
    var ratioText = lv === 0 ? "1 : 1" : "1 : 1/" + denom;
    var statsEl = document.getElementById("pyramidStats");
    if (statsEl) {
      statsEl.innerHTML =
        "<span>시어핀스키 피라미드 <strong>" + lv + "단계</strong></span>" +
        "<span>·</span>" +
        "<span>정사면체 <strong>" + count + "개</strong> (4" + sup + ")</span>" +
        "<span>·</span>" +
        "<span>닮음비 <strong>" + ratioText + "</strong></span>";
    }

    // Sync 3D level buttons
    document.querySelectorAll(".p-lv-btn").forEach(function (btn) {
      btn.classList.toggle("active", Number(btn.getAttribute("data-p-lv")) === lv);
    });

    // Sync left 2D step highlight (for lv 0..3)
    document.querySelectorAll("#sierpinski2DList .step-row").forEach(function (row) {
      row.classList.toggle("active", Number(row.getAttribute("data-level")) === lv);
    });
  }

  function setPyramidLevel(lv) {
    currentPyramidLevel = lv;
    if (mainPyramidViewer) mainPyramidViewer.setModel(lv, isTreeGlow);
    if (modalPyramidViewer) modalPyramidViewer.setModel(lv, isTreeGlow);
    updatePyramidStatsUI(lv);
  }

  // Bind 3D level buttons
  document.querySelectorAll(".p-lv-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setPyramidLevel(Number(btn.getAttribute("data-p-lv")));
    });
  });

  // Bind Left 2D Sierpinski step rows -> sync 3D!
  document.querySelectorAll("#sierpinski2DList .step-row").forEach(function (row) {
    row.addEventListener("click", function () {
      setPyramidLevel(Number(row.getAttribute("data-level")));
    });
  });

  // Tree Glow toggle
  var btnTreeGlow = document.getElementById("btnTreeGlow");
  btnTreeGlow.addEventListener("click", function () {
    isTreeGlow = !isTreeGlow;
    btnTreeGlow.classList.toggle("active", isTreeGlow);
    btnTreeGlow.setAttribute("aria-pressed", String(isTreeGlow));
    if (mainPyramidViewer) mainPyramidViewer.setModel(currentPyramidLevel, isTreeGlow);
    if (modalPyramidViewer) modalPyramidViewer.setModel(currentPyramidLevel, isTreeGlow);
  });

  // Auto-rotate toggle
  var btnAutoRotate = document.getElementById("btnAutoRotate");
  btnAutoRotate.addEventListener("click", function () {
    isAutoRotate = !isAutoRotate;
    btnAutoRotate.classList.toggle("active", isAutoRotate);
    btnAutoRotate.setAttribute("aria-pressed", String(isAutoRotate));
    if (mainPyramidViewer) mainPyramidViewer.setAutoRotate(isAutoRotate);
    if (modalPyramidViewer) modalPyramidViewer.setAutoRotate(isAutoRotate);
  });

  // Prepare crisp WebGL snapshot before printing
  function capturePrintSnapshot() {
    if (!mainPyramidViewer || !pyramidPrintImg) return;
    try {
      var dataUrl = mainPyramidViewer.snapshotDataURL();
      pyramidPrintImg.src = dataUrl;
      pyramidPrintImg.classList.add("ready");
      pyramidWrap.classList.add("has-print-img");
    } catch (e) {
      // Fallback to canvas directly if needed
    }
  }

  function clearPrintSnapshot() {
    if (!pyramidPrintImg) return;
    pyramidPrintImg.classList.remove("ready");
    pyramidWrap.classList.remove("has-print-img");
  }

  window.addEventListener("beforeprint", capturePrintSnapshot);
  window.addEventListener("afterprint", clearPrintSnapshot);

  btnPrint.addEventListener("click", function () {
    capturePrintSnapshot();
    setTimeout(function () {
      window.print();
    }, 60);
  });

  /* =========================================================
     3. FOUR INTERACTIVE GEOMETRIC EXAMPLES (1 -> 2 -> 3 -> 4단계)
     ========================================================= */
  var geoState = {
    mandelbrot: 1, // Print default: iconic full Mandelbrot silhouette; click zooms 1->2->3->4
    koch: 3,       // Print default: intricate Koch snowflake; click cycles 1->2->3->4
    tree: 4,       // Print default: lush fractal tree; click cycles 1->2->3->4
    scaling: 4     // Print default: all 4 similar triangles; click cycles 1->2->3->4
  };

  /* ---------- 3A. Mandelbrot Set (Canvas 4-Stage Zoom) ---------- */
  var MANDELBROT_STAGES = {
    1: { cx: -0.56, cy: 0.0, scale: 2.75, maxIter: 75, label: "1단계 · 전체", metric: "배율 1×", note: "복소평면에서 z → z² + c 규칙을 무한히 반복할 때 발산하지 않는 점들의 집합입니다. 클릭하면 경계 속으로 확대됩니다!" },
    2: { cx: -0.743643887, cy: 0.131825904, scale: 0.24, maxIter: 120, label: "2단계 · 해마 계곡", metric: "배율 12×", note: "메인 카드 모양과 원이 만나는 경계('해마 계곡')를 12배 확대하면 소용돌이 모양이 꼬리를 물고 반복됩니다." },
    3: { cx: -0.743643887, cy: 0.131825904, scale: 0.028, maxIter: 180, label: "3단계 · 이중 나선", metric: "배율 98×", note: "약 100배 확대하자 더욱 정교한 이중 나선 프랙탈 패턴이 펼쳐집니다. 경계는 확대할수록 끝없이 복잡해집니다." },
    4: { cx: -0.743643887, cy: 0.131825904, scale: 0.0042, maxIter: 260, label: "4단계 · 미니 맨델브로", metric: "배율 655×", note: "650배 이상 확대하면 깊은 경계 한가운데에서 1단계 전체 모습과 똑같이 닮은 '미니 맨델브로 집합'이 다시 나타납니다!" }
  };

  var mandelbrotCache = {};

  function drawMandelbrotToCanvas(canvas, step) {
    if (!canvas) return;
    var cfg = MANDELBROT_STAGES[step] || MANDELBROT_STAGES[1];
    var w = canvas.width;
    var h = canvas.height;
    var ctx = canvas.getContext("2d");
    var cacheKey = w + "x" + h + "_" + step;

    if (mandelbrotCache[cacheKey]) {
      ctx.putImageData(mandelbrotCache[cacheKey], 0, 0);
      return;
    }

    var img = ctx.createImageData(w, h);
    var data = img.data;
    var aspect = w / h;
    var xSpan = cfg.scale * aspect;
    var ySpan = cfg.scale;
    var xMin = cfg.cx - xSpan / 2;
    var yMin = cfg.cy - ySpan / 2;
    var maxIter = cfg.maxIter;

    for (var py = 0; py < h; py++) {
      var ci = yMin + (py / h) * ySpan;
      for (var px = 0; px < w; px++) {
        var cr = xMin + (px / w) * xSpan;
        var zr = 0, zi = 0, zr2 = 0, zi2 = 0;
        var iter = 0;
        while (zr2 + zi2 <= 4.0 && iter < maxIter) {
          zi = 2 * zr * zi + ci;
          zr = zr2 - zi2 + cr;
          zr2 = zr * zr;
          zi2 = zi * zi;
          iter++;
        }

        var idx = (py * w + px) * 4;
        if (iter === maxIter) {
          // Inside Mandelbrot set: deep sapphire ink
          data[idx] = 11;
          data[idx + 1] = 26;
          data[idx + 2] = 66;
          data[idx + 3] = 255;
        } else {
          // Smooth escape-time crystalline blue-white palette
          var logZn = Math.log(zr2 + zi2) / 2;
          var nu = Math.log(logZn / Math.LN2) / Math.LN2;
          var smooth = Math.max(0, iter + 1 - nu);
          var t = Math.pow(Math.min(1, smooth / maxIter), 0.52);

          // Stage 1 keeps clean icy-white background like the poster; deeper zooms show luminous sapphire-cyan ribbons
          if (step === 1) {
            var k = Math.min(1, smooth / 22);
            var r = Math.round(244 - k * 212);
            var g = Math.round(250 - k * 145);
            var b = Math.round(255 - k * 25);
            data[idx] = r;
            data[idx + 1] = g;
            data[idx + 2] = b;
            data[idx + 3] = 255;
          } else {
            var wave = 0.5 + 0.5 * Math.sin(smooth * 0.24);
            var r2 = Math.round(14 + 175 * Math.pow(t, 0.7) + 45 * wave * t);
            var g2 = Math.round(45 + 195 * Math.pow(t, 0.55));
            var b2 = Math.round(115 + 140 * Math.pow(t, 0.35));
            data[idx] = Math.min(255, r2);
            data[idx + 1] = Math.min(255, g2);
            data[idx + 2] = Math.min(255, b2);
            data[idx + 3] = 255;
          }
        }
      }
    }

    mandelbrotCache[cacheKey] = img;
    ctx.putImageData(img, 0, 0);
  }

  /* ---------- 3B. Koch Snowflake (SVG 1 -> 2 -> 3 -> 4단계) ---------- */
  var KOCH_INFO = {
    1: { depth: 0, sides: 3, perim: "1배", note: "1단계는 한 변의 길이가 1인 정삼각형(변 3개)에서 출발합니다." },
    2: { depth: 1, sides: 12, perim: "4/3배", note: "2단계는 각 변을 3등분해 가운데에 작은 정삼각형을 붙여 12개 변의 별 모양이 되며, 둘레가 4/3배로 늘어납니다." },
    3: { depth: 2, sides: 48, perim: "16/9배", note: "3단계에서는 12개의 변마다 같은 규칙을 반복해 48개의 변을 가진 눈송이 모양이 만들어집니다." },
    4: { depth: 3, sides: 192, perim: "64/27배", note: "4단계는 192개의 변으로 이루어집니다! 이 과정을 무한히 반복하면 넓이는 유한하지만 둘레의 길이는 무한대가 됩니다." }
  };

  function generateKochPoints(cx, cy, r, depth) {
    var pts = [];
    for (var i = 0; i < 3; i++) {
      var a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }

    for (var d = 0; d < depth; d++) {
      var next = [];
      for (var j = 0; j < pts.length; j++) {
        var p1 = pts[j];
        var p2 = pts[(j + 1) % pts.length];
        var dx = p2[0] - p1[0];
        var dy = p2[1] - p1[1];
        var aPt = [p1[0] + dx / 3, p1[1] + dy / 3];
        var bPt = [p1[0] + (2 * dx) / 3, p1[1] + (2 * dy) / 3];
        // Outward equilateral peak (clockwise screen coords -> rotate -60 deg)
        var vx = bPt[0] - aPt[0];
        var vy = bPt[1] - aPt[1];
        var cos60 = 0.5, sin60 = Math.sqrt(3) / 2;
        var peak = [
          aPt[0] + vx * cos60 + vy * sin60,
          aPt[1] - vx * sin60 + vy * cos60
        ];
        next.push(p1, aPt, peak, bPt);
      }
      pts = next;
    }
    return pts;
  }

  function buildKochSVG(step, viewW, viewH) {
    var cfg = KOCH_INFO[step] || KOCH_INFO[3];
    var r = Math.min(viewW, viewH) * 0.38;
    var cx = viewW / 2;
    var cy = viewH / 2 + 4;
    var pts = generateKochPoints(cx, cy, r, cfg.depth);
    var basePts = generateKochPoints(cx, cy, r, 0);

    var polyStr = pts.map(function (p) { return p[0].toFixed(2) + "," + p[1].toFixed(2); }).join(" ");
    var baseStr = basePts.map(function (p) { return p[0].toFixed(2) + "," + p[1].toFixed(2); }).join(" ");

    return (
      '<svg viewBox="0 0 ' + viewW + " " + viewH + '" preserveAspectRatio="xMidYMid meet">' +
      "<defs>" +
      '<linearGradient id="kochFill' + step + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#bae6fd" stop-opacity="0.52"/>' +
      '<stop offset="100%" stop-color="#93c5fd" stop-opacity="0.22"/>' +
      "</linearGradient>" +
      "</defs>" +
      (step > 1 ? '<polygon points="' + baseStr + '" fill="none" stroke="#93c5fd" stroke-width="1.2" stroke-dasharray="4 4"/>' : "") +
      '<polygon points="' + polyStr + '" fill="url(#kochFill' + step + ')" stroke="#1e3a8a" stroke-width="' + (step >= 4 ? "1.6" : "2.2") + '" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  /* ---------- 3C. Fractal Tree (SVG 1 -> 2 -> 3 -> 4단계) ---------- */
  var TREE_INFO = {
    1: { depth: 2, branches: 3, note: "1단계: 중심 줄기에서 두 갈래로 나뉘며 닮음비 0.72로 가지치기가 시작됩니다." },
    2: { depth: 4, branches: 15, note: "2단계: 갈라진 가지가 다시 같은 각도(25°)로 두 갈래씩 뻗어 총 15개의 가지가 형성됩니다." },
    3: { depth: 6, branches: 63, note: "3단계: 자기닮음 규칙이 6번 반복되어 63개의 가지가 균형 잡힌 나무 실루엣을 이룹니다." },
    4: { depth: 8, branches: 255, note: "4단계: 총 255개의 가지가 뻗어 풍성한 프랙탈 나무가 완성됩니다. 작은 가지 하나를 떼어내도 전체 나무와 닮았습니다!" }
  };

  function buildTreeSVG(step, viewW, viewH) {
    var cfg = TREE_INFO[step] || TREE_INFO[4];
    var maxDepth = cfg.depth;
    var lines = [];

    var startX = viewW / 2;
    var startY = viewH - 18;
    var trunkLen = viewH * 0.255;

    function branch(x, y, len, angle, depth) {
      var x2 = x + len * Math.cos(angle);
      var y2 = y + len * Math.sin(angle);
      var ratio = depth / maxDepth;
      var sw = Math.max(0.85, Math.pow(ratio, 1.35) * 6.5);
      var col = ratio > 0.65 ? "#0f2554" : ratio > 0.35 ? "#1d4ed8" : "#0284c7";
      lines.push(
        '<line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) +
        '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) +
        '" stroke="' + col + '" stroke-width="' + sw.toFixed(2) + '" stroke-linecap="round"/>'
      );
      if (depth > 1) {
        var spread = 0.42; // ~24 deg
        branch(x2, y2, len * 0.725, angle - spread, depth - 1);
        branch(x2, y2, len * 0.725, angle + spread, depth - 1);
      }
    }

    branch(startX, startY, trunkLen, -Math.PI / 2, maxDepth);

    return (
      '<svg viewBox="0 0 ' + viewW + " " + viewH + '" preserveAspectRatio="xMidYMid meet">' +
      '<line x1="' + (viewW * 0.22) + '" y1="' + (startY + 2) + '" x2="' + (viewW * 0.78) + '" y2="' + (startY + 2) + '" stroke="#bfdbfe" stroke-width="2" stroke-linecap="round"/>' +
      lines.join("") +
      "</svg>"
    );
  }

  /* ---------- 3D. Similarity Scaling (SVG 1 -> 2 -> 3 -> 4단계) ---------- */
  var SCALING_INFO = {
    1: { metric: "기준 도형 (1배)", note: "1단계: 한 변의 길이가 1, 넓이가 1인 기준 정삼각형입니다." },
    2: { metric: "닮음비 1 : 2 (넓이 1:4)", note: "2단계: 길이를 2배 확대하면 모든 대응각(60°)은 같고, 넓이는 2² = 4배가 됩니다." },
    3: { metric: "닮음비 1 : 2 : 4", note: "3단계: 다시 2배 확대(기준의 4배)하면 넓이는 4² = 16배로 커지며 완벽한 닮음 모양을 유지합니다." },
    4: { metric: "닮음비 1 : 2 : 4 : 8", note: "4단계: 일정한 닮음비(×2)로 계속 확대·축소해도 모양은 그대로! 이것이 프랙탈 자기닮음의 핵심 원리입니다." }
  };

  function buildScalingSVG(step, viewW, viewH) {
    // 4 similar triangles placed cleanly left-to-right on a shared baseline
    var baseY = viewH - 42;
    var items = [
      { cx: viewW * 0.12, side: viewW * 0.085, label: "×1", area: "1", color: "#93c5fd" },
      { cx: viewW * 0.27, side: viewW * 0.145, label: "×2", area: "4", color: "#60a5fa" },
      { cx: viewW * 0.49, side: viewW * 0.225, label: "×4", area: "16", color: "#3b82f6" },
      { cx: viewW * 0.79, side: viewW * 0.335, label: "×8", area: "64", color: "#1d4ed8" }
    ];

    var parts = [];
    // Baseline
    parts.push('<line x1="16" y1="' + baseY + '" x2="' + (viewW - 16) + '" y2="' + baseY + '" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="4 4"/>');

    items.forEach(function (it, idx) {
      var active = idx < step;
      var triH = it.side * Math.sqrt(3) / 2;
      var x1 = it.cx, y1 = baseY - triH;
      var x2 = it.cx - it.side / 2, y2 = baseY;
      var x3 = it.cx + it.side / 2, y3 = baseY;

      if (active) {
        parts.push(
          '<polygon points="' + x1.toFixed(1) + "," + y1.toFixed(1) + " " + x2.toFixed(1) + "," + y2.toFixed(1) + " " + x3.toFixed(1) + "," + y3.toFixed(1) +
          '" fill="' + it.color + '" fill-opacity="0.88" stroke="#0f2554" stroke-opacity="0.28" stroke-width="1.3"/>'
        );
        // Small downward arrow & ratio label under triangle
        parts.push(
          '<path d="M' + it.cx.toFixed(1) + " " + (baseY + 5) + " V" + (baseY + 15) +
          " M" + (it.cx - 3.5).toFixed(1) + " " + (baseY + 12) + " L" + it.cx.toFixed(1) + " " + (baseY + 16) + " L" + (it.cx + 3.5).toFixed(1) + " " + (baseY + 12) +
          '" fill="none" stroke="#2563eb" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
        );
        parts.push(
          '<text x="' + it.cx.toFixed(1) + '" y="' + (baseY + 30) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e3a8a">' + it.label + "</text>"
        );
      } else {
        // Ghost dashed preview of upcoming step
        parts.push(
          '<polygon points="' + x1.toFixed(1) + "," + y1.toFixed(1) + " " + x2.toFixed(1) + "," + y2.toFixed(1) + " " + x3.toFixed(1) + "," + y3.toFixed(1) +
          '" fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-dasharray="4 4"/>'
        );
      }
    });

    // Ratio arc arrow between last two visible triangles
    if (step >= 2) {
      var prev = items[step - 2];
      var curr = items[step - 1];
      var topY = Math.max(20, baseY - curr.side * Math.sqrt(3) / 2 - 14);
      var midX = (prev.cx + curr.cx) / 2;
      parts.push(
        '<path d="M' + prev.cx.toFixed(1) + " " + (topY + 14) + " Q" + midX.toFixed(1) + " " + (topY - 6) + " " + (curr.cx - 6).toFixed(1) + " " + (topY + 6) +
        '" fill="none" stroke="#0284c7" stroke-width="1.8" stroke-dasharray="3 2"/>' +
        '<text x="' + midX.toFixed(1) + '" y="' + (topY + 1) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#0284c7">×2</text>'
      );
    }

    return '<svg viewBox="0 0 ' + viewW + " " + viewH + '" preserveAspectRatio="xMidYMid meet">' + parts.join("") + "</svg>";
  }

  /* ---------- Render & Sync All 4 Geometric Cards ---------- */
  function updateGeoCard(type) {
    var step = geoState[type];
    // Update pills
    var pillWrap = document.querySelector('[data-pills="' + type + '"]');
    if (pillWrap) {
      pillWrap.querySelectorAll(".g-step-btn").forEach(function (btn) {
        btn.classList.toggle("active", Number(btn.getAttribute("data-step")) === step);
      });
    }

    var badge = document.getElementById("badge-" + type);
    var metric = document.getElementById("metric-" + type);

    if (type === "mandelbrot") {
      var mCfg = MANDELBROT_STAGES[step];
      drawMandelbrotToCanvas(document.getElementById("canvasMandelbrot"), step);
      if (badge) badge.textContent = mCfg.label;
      if (metric) metric.textContent = mCfg.metric;
    } else if (type === "koch") {
      var kCfg = KOCH_INFO[step];
      document.getElementById("svgKoch").innerHTML = buildKochSVG(step, 300, 224);
      if (badge) badge.textContent = step + "단계";
      if (metric) metric.textContent = "변 " + kCfg.sides + "개 · 둘레 " + kCfg.perim;
    } else if (type === "tree") {
      var tCfg = TREE_INFO[step];
      document.getElementById("svgTree").innerHTML = buildTreeSVG(step, 300, 224);
      if (badge) badge.textContent = step + "단계";
      if (metric) metric.textContent = "가지 " + tCfg.branches + "개";
    } else if (type === "scaling") {
      var sCfg = SCALING_INFO[step];
      document.getElementById("svgScaling").innerHTML = buildScalingSVG(step, 300, 224);
      if (badge) badge.textContent = step + "단계";
      if (metric) metric.textContent = sCfg.metric;
    }
  }

  ["mandelbrot", "koch", "tree", "scaling"].forEach(updateGeoCard);

  // Clicking card visual cycles 1 -> 2 -> 3 -> 4 -> 1
  document.querySelectorAll("[data-cycle-geo]").forEach(function (box) {
    box.addEventListener("click", function () {
      var type = box.getAttribute("data-cycle-geo");
      geoState[type] = (geoState[type] % 4) + 1;
      updateGeoCard(type);
    });
  });

  // Clicking 1/2/3/4 pill jumps directly to that step
  document.querySelectorAll(".geo-step-pills").forEach(function (wrap) {
    var type = wrap.getAttribute("data-pills");
    wrap.querySelectorAll(".g-step-btn").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        geoState[type] = Number(btn.getAttribute("data-step"));
        updateGeoCard(type);
      });
    });
  });

  /* =========================================================
     4. EXPANDED EXPLORATION MODAL (3D, Geometry, Nature)
     ========================================================= */
  var modal = document.getElementById("exploreModal");
  var modalTitle = document.getElementById("modalTitle");
  var modalSubtitle = document.getElementById("modalSubtitle");
  var modalStage = document.getElementById("modalStage");
  var modalControls = document.getElementById("modalControls");
  var modalMathNote = document.getElementById("modalMathNote");
  var btnCloseModal = document.getElementById("btnCloseModal");

  var modalPyramidViewer = null;
  var currentModalType = null;

  function closeModal() {
    modal.classList.remove("open");
    if (modalPyramidViewer) {
      modalPyramidViewer.dispose();
      modalPyramidViewer = null;
    }
    modalStage.innerHTML = "";
    modalStage.classList.remove("is-3d");
    modalControls.innerHTML = "";
    currentModalType = null;
  }

  btnCloseModal.addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  /* ---------- 4A. Open 3D Pyramid Modal ---------- */
  function open3DModal() {
    closeModal();
    currentModalType = "pyramid3d";
    modalTitle.textContent = "3D 시어핀스키 피라미드 탐구";
    modalSubtitle.textContent = "드래그해서 360° 회전하고, 두 손가락 또는 휠로 확대·축소해보세요!";
    modalStage.classList.add("is-3d");
    modal.classList.add("open");

    modalPyramidViewer = createPyramidViewer(modalStage, { autoRotate: isAutoRotate });

    function render3DModalControls() {
      var lv = currentPyramidLevel;
      var count = Math.pow(4, lv);
      var denom = Math.pow(2, lv);
      var ratioStr = lv === 0 ? "1 : 1" : "1 : 1/" + denom;
      var volFrac = lv === 0 ? "1" : "1/" + Math.pow(2, lv);

      var btns = [0, 1, 2, 3, 4].map(function (n) {
        return '<button type="button" class="m-btn ' + (n === lv ? "active" : "") + '" data-m3d="' + n + '">' + n + "단계 (" + Math.pow(4, n) + "개)</button>";
      }).join("");

      modalControls.innerHTML =
        '<div class="modal-step-row">' + btns + "</div>" +
        '<div class="modal-step-row">' +
        '<button type="button" class="m-btn ' + (isTreeGlow ? "active" : "") + '" id="mBtnGlow">✨ 트리 조명</button>' +
        '<button type="button" class="m-btn" id="mBtnReset3D">각도 초기화</button>' +
        "</div>";

      modalMathNote.innerHTML =
        "<strong>시어핀스키 피라미드 " + lv + "단계 수학 포인트</strong><br>" +
        "• 작은 정사면체 개수: <strong>4<sup>" + lv + "</sup> = " + count + "개</strong><br>" +
        "• 한 모서리의 닮음비: <strong>" + ratioStr + "</strong> (전체와 완벽히 닮은 정사면체!)<br>" +
        "• 전체 부피 변화: 단계마다 (1/2)³ × 4 = 1/2씩 줄어들어 현재 부피는 처음의 <strong>" + volFrac + "</strong>입니다. (놀랍게도 겉넓이는 항상 그대로!)";

      modalControls.querySelectorAll("[data-m3d]").forEach(function (b) {
        b.addEventListener("click", function () {
          setPyramidLevel(Number(b.getAttribute("data-m3d")));
          render3DModalControls();
        });
      });

      document.getElementById("mBtnGlow").addEventListener("click", function () {
        btnTreeGlow.click();
        render3DModalControls();
      });

      document.getElementById("mBtnReset3D").addEventListener("click", function () {
        if (modalPyramidViewer) modalPyramidViewer.resetCamera();
      });
    }

    render3DModalControls();
  }

  document.getElementById("btnExpand3D").addEventListener("click", open3DModal);

  /* ---------- 4B. Open Geometry Example Modal ---------- */
  var GEO_META = {
    mandelbrot: { title: "맨델브로 집합 (4단계 확대 탐구)", sub: "단계를 누르거나 그림을 클릭해 경계 속 자기닮음을 확대해보세요." },
    koch: { title: "코흐 눈송이 (1→2→3→4단계)", sub: "각 변이 1/3 크기의 삼각형으로 쪼개지는 과정을 확인해보세요." },
    tree: { title: "프랙탈 나무 (1→2→3→4단계)", sub: "일정한 각도와 닮음비로 가지가 뻗어나가는 과정을 확인해보세요." },
    scaling: { title: "닮음 도형의 축소·확대 (1→2→3→4단계)", sub: "닮음비에 따라 길이와 넓이가 어떻게 변하는지 확인해보세요." }
  };

  function openGeoModal(type) {
    closeModal();
    currentModalType = type;
    var meta = GEO_META[type];
    modalTitle.textContent = meta.title;
    modalSubtitle.textContent = meta.sub;
    modal.classList.add("open");

    function renderGeoModal() {
      var step = geoState[type];
      if (type === "mandelbrot") {
        modalStage.innerHTML = '<canvas id="modalMandelCanvas" width="600" height="420"></canvas>';
        drawMandelbrotToCanvas(document.getElementById("modalMandelCanvas"), step);
        var mCfg = MANDELBROT_STAGES[step];
        modalMathNote.innerHTML = "<strong>" + mCfg.label + " (" + mCfg.metric + ")</strong><br>" + mCfg.note;
      } else if (type === "koch") {
        modalStage.innerHTML = buildKochSVG(step, 560, 400);
        var kCfg = KOCH_INFO[step];
        modalMathNote.innerHTML = "<strong>코흐 눈송이 " + step + "단계 · 변 " + kCfg.sides + "개 · 둘레 " + kCfg.perim + "</strong><br>" + kCfg.note;
      } else if (type === "tree") {
        modalStage.innerHTML = buildTreeSVG(step, 560, 400);
        var tCfg = TREE_INFO[step];
        modalMathNote.innerHTML = "<strong>프랙탈 나무 " + step + "단계 · 가지 " + tCfg.branches + "개</strong><br>" + tCfg.note;
      } else if (type === "scaling") {
        modalStage.innerHTML = buildScalingSVG(step, 560, 400);
        var sCfg = SCALING_INFO[step];
        modalMathNote.innerHTML = "<strong>닮음 도형 " + step + "단계 · " + sCfg.metric + "</strong><br>" + sCfg.note;
      }

      var stepBtns = [1, 2, 3, 4].map(function (n) {
        return '<button type="button" class="m-btn ' + (n === step ? "active" : "") + '" data-mg="' + n + '">' + n + "단계</button>";
      }).join("");

      modalControls.innerHTML =
        '<div class="modal-step-row">' + stepBtns + "</div>" +
        '<button type="button" class="m-btn" id="mBtnNextGeo">다음 단계 →</button>';

      modalControls.querySelectorAll("[data-mg]").forEach(function (b) {
        b.addEventListener("click", function () {
          geoState[type] = Number(b.getAttribute("data-mg"));
          updateGeoCard(type);
          renderGeoModal();
        });
      });

      document.getElementById("mBtnNextGeo").addEventListener("click", function () {
        geoState[type] = (geoState[type] % 4) + 1;
        updateGeoCard(type);
        renderGeoModal();
      });
    }

    modalStage.onclick = function () {
      if (currentModalType === type) {
        geoState[type] = (geoState[type] % 4) + 1;
        updateGeoCard(type);
        renderGeoModal();
      }
    };

    renderGeoModal();
  }

  document.querySelectorAll("[data-expand-geo]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      openGeoModal(btn.getAttribute("data-expand-geo"));
    });
  });

  /* ---------- 4C. Open Nature Fractal Detail Modal ---------- */
  var NATURE_DATA = {
    fern: {
      title: "고사리 잎 속 프랙탈",
      sub: "자연에서 만나는 로그 나선과 자기닮음 잎맥",
      img: "/fractal/assets/nature-fern.jpg",
      note: "<strong>수학 포인트:</strong> 고사리 잎의 작은 잎사귀(소엽) 하나를 확대해보면 커다란 고사리 잎 전체와 거의 똑같은 닮은 모양을 하고 있습니다. 또한 어린 잎이 말려 있는 곡선은 중심에서 멀어질수록 일정한 비율로 커지는 <strong>로그 나선</strong> 구조입니다. (수학자 반슬리가 4개의 닮음 변환만으로 컴퓨터에서 '반슬리 고사리'를 그려낸 것으로 유명해요!)"
    },
    romanesco: {
      title: "로마네스코 브로콜리 속 프랙탈",
      sub: "피보나치 수열과 3차원 원뿔 자기닮음",
      img: "/fractal/assets/nature-romanesco.jpg",
      note: "<strong>수학 포인트:</strong> 전체 브로콜리가 원뿔 모양인데, 그 표면을 이루는 작은 봉오리들도 똑같은 원뿔이고, 그 위의 더 작은 돌기마저 원뿔 모양이 반복됩니다. 나선 줄의 개수를 세어보면 <strong>5, 8, 13, 21</strong>처럼 피보나치 수가 나타나 햇빛을 가장 효율적으로 받도록 설계되어 있습니다."
    },
    snowflake: {
      title: "눈송이 속 프랙탈",
      sub: "6방 대칭 결정 성장과 코흐 곡선의 원리",
      img: "/fractal/assets/nature-snowflake.jpg",
      note: "<strong>수학 포인트:</strong> 물 분자(H₂O)가 얼 때 육각형 결정 격자를 이루기 때문에 눈송이는 항상 <strong>60° 회전 대칭(6방 대칭)</strong>을 가집니다. 구름 속을 떨어지며 수증기가 모서리에 달라붙을 때 큰 가지와 닮은 작은 가지가 반복 성장해 '코흐 눈송이'와 닮은 프랙탈이 만들어집니다."
    },
    lightning: {
      title: "번개 속 프랙탈",
      sub: "최소 저항 경로가 만드는 가지치기 자기닮음",
      img: "/fractal/assets/nature-lightning.jpg",
      note: "<strong>수학 포인트:</strong> 하늘에서 땅으로 전류가 흐를 때 공기 중 저항이 가장 작은 길을 따라 무작위로 갈라지며 나아갑니다. 이 과정을 수학적으로 측정하면 1차원 선과 2차원 면 사이인 <strong>약 1.7차원의 프랙탈 차원</strong>을 가지며, 혈관·강줄기·나뭇가지와 같은 효율적인 에너지 분배 구조입니다."
    }
  };

  document.querySelectorAll("[data-nature]").forEach(function (card) {
    card.addEventListener("click", function () {
      var key = card.getAttribute("data-nature");
      var info = NATURE_DATA[key];
      if (!info) return;
      closeModal();
      currentModalType = "nature";
      modalTitle.textContent = info.title;
      modalSubtitle.textContent = info.sub;
      modalStage.onclick = null;
      modalStage.innerHTML = '<img class="nature-modal-img" src="' + info.img + '" alt="' + info.title + '">';
      modalControls.innerHTML = "";
      modalMathNote.innerHTML = info.note;
      modal.classList.add("open");
    });
  });

  /* =========================================================
     5. RESET TO PRINT-IDEAL STATE
     ========================================================= */
  btnResetView.addEventListener("click", function () {
    isTreeGlow = false;
    btnTreeGlow.classList.remove("active");
    btnTreeGlow.setAttribute("aria-pressed", "false");

    setPyramidLevel(3);
    if (mainPyramidViewer) mainPyramidViewer.resetCamera();

    geoState.mandelbrot = 1;
    geoState.koch = 3;
    geoState.tree = 4;
    geoState.scaling = 4;
    ["mandelbrot", "koch", "tree", "scaling"].forEach(updateGeoCard);

    conceptHighlightCorner = 2;
    renderConceptDiagram();
  });
})();
