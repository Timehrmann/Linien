// Canvas setup
const canvas = document.getElementById('waveCanvas');
const ctx = canvas.getContext('2d');

// Configuration
const config = {
    lineCount: 10,
    pointsPerLine: 150,
    baseAmplitude: 30,
    waveSpeed: 0.01,
    mouseInfluenceRadius: 200,
    mouseInfluenceStrength: 100,
    lineSpacing: null, // calculated dynamically
    colors: [
        { h: 200, s: 80, l: 60 },  // Cyan
        { h: 280, s: 70, l: 65 },  // Purple
        { h: 330, s: 75, l: 60 },  // Pink
        { h: 180, s: 70, l: 55 },  // Teal
    ]
};

// State
let mouse = { x: -1000, y: -1000 };
let time = 0;
let lines = [];

// Resize handler
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    config.lineSpacing = canvas.height / (config.lineCount + 1);
    initLines();
}

// Initialize line data
function initLines() {
    lines = [];
    for (let i = 0; i < config.lineCount; i++) {
        const baseY = (i + 1) * config.lineSpacing;
        const colorIndex = i % config.colors.length;
        const color = config.colors[colorIndex];

        lines.push({
            baseY,
            points: [],
            color,
            phase: Math.random() * Math.PI * 2,
            frequency: 0.8 + Math.random() * 0.4,
            amplitude: config.baseAmplitude * (0.7 + Math.random() * 0.6)
        });
    }
}

// Calculate wave offset for a point
function getWaveOffset(x, line, time) {
    const normalizedX = x / canvas.width;
    return Math.sin(normalizedX * Math.PI * 2 * line.frequency + time + line.phase) * line.amplitude;
}

// Calculate mouse influence on a point
function getMouseInfluence(x, y) {
    const dx = x - mouse.x;
    const dy = y - mouse.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > config.mouseInfluenceRadius) return 0;

    const influence = 1 - (distance / config.mouseInfluenceRadius);
    const eased = influence * influence * influence; // Cubic easing

    // Push away from mouse
    const angle = Math.atan2(dy, dx);
    return Math.sin(angle) * eased * config.mouseInfluenceStrength;
}

// Draw a single line
function drawLine(line, index) {
    const points = [];
    const segmentWidth = canvas.width / (config.pointsPerLine - 1);

    // Calculate all points
    for (let i = 0; i < config.pointsPerLine; i++) {
        const x = i * segmentWidth;
        const waveOffset = getWaveOffset(x, line, time);
        const baseY = line.baseY + waveOffset;
        const mouseOffset = getMouseInfluence(x, baseY);

        points.push({
            x,
            y: baseY + mouseOffset
        });
    }

    // Draw the line with gradient
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    // Use quadratic curves for smoothness
    for (let i = 1; i < points.length - 1; i++) {
        const xc = (points[i].x + points[i + 1].x) / 2;
        const yc = (points[i].y + points[i + 1].y) / 2;
        ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
    }

    // Last point
    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);

    // Use solid black for the stroke
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // No glow effect
}

// Main animation loop
function animate() {
    // Clear complete canvas each frame to remove any trail/glow
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update time
    time += config.waveSpeed;

    // Draw all lines
    lines.forEach((line, index) => {
        drawLine(line, index);
    });

    requestAnimationFrame(animate);
}

// Mouse move handler
function handleMouseMove(e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
}

// Touch handler for mobile
function handleTouchMove(e) {
    if (e.touches.length > 0) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
    }
}

// Mouse leave handler
function handleMouseLeave() {
    mouse.y = -1000;
}

// Event listeners
window.addEventListener('resize', resize);
window.addEventListener('mousemove', handleMouseMove);
window.addEventListener('touchmove', handleTouchMove);
window.addEventListener('mouseleave', handleMouseLeave);

// Initialize
resize();
animate();
