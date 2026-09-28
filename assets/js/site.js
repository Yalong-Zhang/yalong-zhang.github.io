document.querySelector('[data-publications]').innerHTML = `
<article class="paper"><p class="venue">SIGMOD 2027</p><p class="title">Scaling Up Density Decomposition on Massive Graphs</p><p class="authors"><b>Yalong Zhang</b>, Rong-Hua Li, Qi Zhang, Jiaqi Jiang, Qiangqiang Dai, Guoren Wang</p></article>
<article class="paper"><p class="venue">ICDE 2026</p><p class="title">Density Decomposition of Multilayer Graphs</p><p class="authors">Jiaqi Jiang, Rong-Hua Li, <b>Yalong Zhang</b></p></article>
<article class="paper"><p class="venue">IEEE TKDE</p><p class="title">Pseudoarboricity-Based Skyline Important Community Search in Large Networks</p><p class="authors">Jiaqi Jiang, Rong-Hua Li, Longlong Lin, <b>Yalong Zhang</b>, Yue Zeng, Xiaowei Ye, Guoren Wang</p></article>
<article class="paper"><p class="venue">ICDE 2026</p><p class="title">Querying Historical k-Dense Subgraphs on Temporal Graphs</p><p class="authors">Qi Zhang, <b>Yalong Zhang</b>, Rong-Hua Li, Xu-Cheng Yin, Guoren Wang</p></article>
<a class="paper" href="https://link.springer.com/article/10.1007/s00778-025-00942-8" target="_blank" rel="noopener"><p class="venue">VLDB Journal</p><p class="title">Density Decomposition on Large Static and Dynamic Graphs: Algorithms and Applications</p><p class="authors">Qi Zhang, Rong-Hua Li, <b>Yalong Zhang</b>, Hongchao Qin, Guoren Wang</p><span class="arrow">↗</span></a>
<a class="paper" href="https://dl.acm.org/doi/10.1145/3725313" target="_blank" rel="noopener"><p class="venue">SIGMOD 2025</p><p class="title">Integral Densest Subgraph Search on Directed Graphs</p><p class="authors"><b>Yalong Zhang</b>, Rong-Hua Li, Longlong Lin, Qi Zhang, Lu Qin, Guoren Wang</p><span class="arrow">↗</span></a>
<a class="paper" href="https://dl.acm.org/doi/10.14778/3712221.3712230" target="_blank" rel="noopener"><p class="venue">VLDB 2025</p><p class="title">Approximate Anchored Densest Subgraph Search on Large Static and Dynamic Graphs</p><p class="authors">Qi Zhang, <b>Yalong Zhang</b>, Rong-Hua Li, Guoren Wang</p><span class="arrow">↗</span></a>
<a class="paper" href="https://dl.acm.org/doi/10.1145/3709680" target="_blank" rel="noopener"><p class="venue">SIGMOD 2025</p><p class="title">Density Decomposition of Bipartite Graphs</p><p class="authors"><b>Yalong Zhang</b>, Rong-Hua Li, Qi Zhang, Hongchao Qin, Lu Qin, Guoren Wang</p><span class="arrow">↗</span></a>
<a class="paper" href="https://dl.acm.org/doi/abs/10.14778/3681954.3681974" target="_blank" rel="noopener"><p class="venue">VLDB 2024</p><p class="title">Efficient Algorithms for Density Decomposition on Large Static and Dynamic Graphs</p><p class="authors"><b>Yalong Zhang</b>, Rong-Hua Li, Qi Zhang, Hongchao Qin, Guoren Wang</p><span class="arrow">↗</span></a>
<a class="paper" href="https://dl.acm.org/doi/10.14778/3681954.3681958" target="_blank" rel="noopener"><p class="venue">VLDB 2024</p><p class="title">Efficient Algorithms for Pseudoarboricity Computation in Large Static and Dynamic Graphs</p><p class="authors"><b>Yalong Zhang</b>, Rong-Hua Li, Qi Zhang, Hongchao Qin, Lu Qin, Guoren Wang</p><span class="arrow">↗</span></a>`;

(() => {
  const canvas = document.querySelector('[data-force-graph]');
  if (!canvas) return;

  const context = canvas.getContext('2d');
  const graphStyles = getComputedStyle(canvas);
  const graphEdge = graphStyles.getPropertyValue('--graph-edge').trim() || '#294f98';
  const graphStroke = graphStyles.getPropertyValue('--graph-stroke').trim() || '#294f98';
  const graphFill = graphStyles.getPropertyValue('--graph-fill').trim() || '#aebee3';
  const graphHoverStroke = graphStyles.getPropertyValue('--graph-hover-stroke').trim() || graphStroke;
  const graphHoverFill = graphStyles.getPropertyValue('--graph-hover-fill').trim() || graphFill;
  const edges = [[0,1],[0,2],[0,3],[0,4],[1,2],[1,3],[1,4],[2,3],[2,4],[3,4],[0,5],[1,5],[1,6],[5,6],[2,7],[3,7],[6,8]];
  const nodes = Array.from({ length: 9 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, hover: 0 }));
  const initialPositions = [
    [.25, .65],
    [.41, .48],
    [.60, .57],
    [.58, .82],
    [.37, .88],
    [.15, .31],
    [.43, .12],
    [.87, .69],
    [.72, .25]
  ];
  const radius = 9;
  let width = 0;
  let height = 0;
  let initialized = false;
  let draggedNode = null;
  let hoveredNode = null;
  let pointerId = null;

  const constrain = node => {
    const inset = radius + 3;
    if (node.x < inset) { node.x = inset; node.vx = Math.abs(node.vx) * .35; }
    if (node.x > width - inset) { node.x = width - inset; node.vx = -Math.abs(node.vx) * .35; }
    if (node.y < inset) { node.y = inset; node.vy = Math.abs(node.vy) * .35; }
    if (node.y > height - inset) { node.y = height - inset; node.vy = -Math.abs(node.vy) * .35; }
  };

  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    const oldWidth = width || bounds.width;
    const oldHeight = height || bounds.height;
    width = bounds.width;
    height = bounds.height;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);

    if (!initialized) {
      nodes.forEach((node, index) => {
        node.x = width * initialPositions[index][0];
        node.y = height * initialPositions[index][1];
      });
      initialized = true;
    } else {
      nodes.forEach(node => {
        node.x = node.x / oldWidth * width;
        node.y = node.y / oldHeight * height;
        constrain(node);
      });
    }
  };

  const release = () => {
    if (pointerId !== null && canvas.hasPointerCapture(pointerId)) {
      canvas.releasePointerCapture(pointerId);
    }
    draggedNode = null;
    pointerId = null;
    canvas.classList.remove('is-dragging');
  };

  const pointerPosition = event => {
    const bounds = canvas.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  };

  canvas.addEventListener('pointerdown', event => {
    const point = pointerPosition(event);
    const candidate = nodes.find(node => Math.hypot(node.x - point.x, node.y - point.y) <= radius + 7);
    if (!candidate) return;
    draggedNode = candidate;
    pointerId = event.pointerId;
    candidate.vx = 0;
    candidate.vy = 0;
    candidate.x = point.x;
    candidate.y = point.y;
    canvas.setPointerCapture(pointerId);
    canvas.classList.add('is-dragging');
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', event => {
    const point = pointerPosition(event);
    if (!draggedNode || event.pointerId !== pointerId) {
      hoveredNode = nodes.find(node => Math.hypot(node.x - point.x, node.y - point.y) <= radius + 6) || null;
      return;
    }
    if (point.x < 0 || point.x > width || point.y < 0 || point.y > height) {
      constrain(draggedNode);
      release();
      return;
    }
    draggedNode.x = point.x;
    draggedNode.y = point.y;
    draggedNode.vx = 0;
    draggedNode.vy = 0;
    constrain(draggedNode);
  });

  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => {
    if (!draggedNode) hoveredNode = null;
  });
  canvas.addEventListener('lostpointercapture', () => {
    draggedNode = null;
    pointerId = null;
    canvas.classList.remove('is-dragging');
  });

  const simulate = () => {
    const centerX = width / 2;
    const centerY = height / 2;
    const idealLength = Math.min(width, height) * .34;
    const rotation = .001;
    const rotationCos = Math.cos(rotation);
    const rotationSin = Math.sin(rotation);

    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const dx = nodes[j].x - nodes[i].x;
        const dy = nodes[j].y - nodes[i].y;
        const distanceSquared = Math.max(dx * dx + dy * dy, 36);
        const distance = Math.sqrt(distanceSquared);
        const force = 115 / distanceSquared;
        const fx = dx / distance * force;
        const fy = dy / distance * force;
        nodes[i].vx -= fx;
        nodes[i].vy -= fy;
        nodes[j].vx += fx;
        nodes[j].vy += fy;
      }
    }

    edges.forEach(([sourceIndex, targetIndex]) => {
      const source = nodes[sourceIndex];
      const target = nodes[targetIndex];
      const dx = target.x - source.x;
      const dy = target.y - source.y;
      const distance = Math.max(Math.hypot(dx, dy), 1);
      const force = (distance - idealLength) * .0045;
      const fx = dx / distance * force;
      const fy = dy / distance * force;
      source.vx += fx;
      source.vy += fy;
      target.vx -= fx;
      target.vy -= fy;
    });

    nodes.forEach(node => {
      if (node !== draggedNode) {
        node.vx += (centerX - node.x) * .0007;
        node.vy += (centerY - node.y) * .0007;
        node.vx *= .94;
        node.vy *= .94;
        const speed = Math.hypot(node.vx, node.vy);
        if (speed > 3) {
          node.vx = node.vx / speed * 3;
          node.vy = node.vy / speed * 3;
        }
        node.x += node.vx;
        node.y += node.vy;

        const relativeX = node.x - centerX;
        const relativeY = node.y - centerY;
        node.x = centerX + relativeX * rotationCos - relativeY * rotationSin;
        node.y = centerY + relativeX * rotationSin + relativeY * rotationCos;
        const rotatedVx = node.vx * rotationCos - node.vy * rotationSin;
        node.vy = node.vx * rotationSin + node.vy * rotationCos;
        node.vx = rotatedVx;
      }
      constrain(node);
    });
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    edges.forEach(([sourceIndex, targetIndex]) => {
      const source = nodes[sourceIndex];
      const target = nodes[targetIndex];
      const isConnected = hoveredNode && (source === hoveredNode || target === hoveredNode);
      context.strokeStyle = graphEdge;
      context.lineWidth = isConnected ? 2.2 : 1.7;
      context.globalAlpha = hoveredNode ? (isConnected ? .95 : .35) : .72;
      context.beginPath();
      context.moveTo(source.x, source.y);
      context.lineTo(target.x, target.y);
      context.stroke();
    });

    context.globalAlpha = 1;
    nodes.forEach(node => {
      const isHovered = node === hoveredNode;
      node.hover += ((isHovered ? 1 : 0) - node.hover) * .18;
      const drawRadius = radius + node.hover * 1.5;
      context.beginPath();
      context.arc(node.x, node.y, drawRadius, 0, Math.PI * 2);
      context.fillStyle = isHovered ? graphHoverFill : graphFill;
      context.fill();
      context.strokeStyle = isHovered ? graphHoverStroke : graphStroke;
      context.lineWidth = isHovered ? 2.6 : 2.1;
      context.stroke();
    });
  };

  const animate = () => {
    simulate();
    draw();
    requestAnimationFrame(animate);
  };

  resize();
  new ResizeObserver(resize).observe(canvas);
  animate();
})();
