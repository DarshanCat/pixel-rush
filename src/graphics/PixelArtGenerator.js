import { CHARACTERS, GAME_HEIGHT, GAME_WIDTH, GROUND_HEIGHT, PALETTE, POWERUP_CONFIG, POWERUP_TYPES } from '../config/gameConfig.js';

/**
 * Draws a scaled pixel rectangle on a 2D canvas context.
 */
function px(ctx, x, y, w, h, color, scale = 3) {
  ctx.fillStyle = color;
  ctx.fillRect(x * scale, y * scale, w * scale, h * scale);
}

/**
 * Creates an offscreen canvas with crisp pixel-art rendering.
 */
function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

/**
 * Draws one frame (16x16 logical grid at 3x scale = 48x48) of a character.
 */
function drawCharacterFrame(ctx, offsetX, char, frameIndex) {
  const s = 3;
  const { primary, secondary, accent, visor } = char.colors;
  ctx.save();
  ctx.translate(offsetX, 0);

  // Squash/bob offsets per frame
  const isRun = frameIndex >= 0 && frameIndex <= 3;
  const isJump = frameIndex === 4;
  const isLand = frameIndex === 5;
  const isHurt = frameIndex === 6;

  const bobY = isRun ? (frameIndex % 2 === 1 ? -1 : 0) : isJump ? -1 : isLand ? 2 : 0;

  // Unique character back/headgear accessories
  if (char.id === 'nova') {
    // Fox tail
    const tailY = isJump ? 10 : 8 + bobY;
    px(ctx, 1, tailY, 3, 2, secondary, s);
    px(ctx, 0, tailY - 1, 2, 2, accent, s);
  } else if (char.id === 'ember') {
    // Flowing cape
    px(ctx, 2, 7 + bobY, 3, 5, secondary, s);
  } else if (char.id === 'byte') {
    // Cyber scarf trail
    const scarfWave = frameIndex % 2 === 0 ? 0 : 1;
    px(ctx, 1, 6 + bobY + scarfWave, 4, 2, secondary, s);
  }

  // Head
  const headY = 2 + bobY;
  const headH = isLand ? 4 : 5;
  px(ctx, 5, headY, 6, headH, primary, s);

  // Character-specific head silhouette
  if (char.id === 'nova') {
    // Fox ears
    px(ctx, 5, headY - 2, 2, 2, primary, s);
    px(ctx, 9, headY - 2, 2, 2, primary, s);
    px(ctx, 6, headY - 1, 1, 1, accent, s);
    px(ctx, 9, headY - 1, 1, 1, accent, s);
  } else if (char.id === 'volt') {
    // Antenna
    px(ctx, 7, headY - 2, 2, 2, secondary, s);
    px(ctx, 7, headY - 3, 2, 1, accent, s);
  } else if (char.id === 'ember') {
    // Knight horns
    px(ctx, 4, headY - 1, 2, 2, accent, s);
    px(ctx, 10, headY - 1, 2, 2, accent, s);
  } else if (char.id === 'glitch') {
    // Floating crown/halo pixel
    px(ctx, 6, headY - 2, 4, 1, secondary, s);
  }

  // Visor / Eyes
  if (isHurt) {
    px(ctx, 7, headY + 1, 4, 2, '#111111', s);
    px(ctx, 8, headY + 1, 1, 1, '#ff4d6d', s);
    px(ctx, 10, headY + 2, 1, 1, '#ff4d6d', s);
  } else {
    px(ctx, 7, headY + 1, 4, 2, visor, s);
    px(ctx, 9, headY + 1, 2, 1, accent, s);
  }

  // Torso
  const torsoY = headY + headH;
  const torsoH = isLand ? 4 : 5;
  px(ctx, 5, torsoY, 6, torsoH, secondary, s);
  px(ctx, 7, torsoY + 1, 2, 2, accent, s);

  // Arms
  if (isJump) {
    px(ctx, 4, torsoY - 1, 2, 3, primary, s);
    px(ctx, 11, torsoY - 2, 2, 3, primary, s);
  } else if (isHurt) {
    px(ctx, 3, torsoY, 2, 3, primary, s);
    px(ctx, 11, torsoY, 2, 3, primary, s);
  } else {
    const armShift = isRun && frameIndex % 2 === 0 ? 1 : -1;
    px(ctx, 4, torsoY + 1 + armShift, 2, 3, primary, s);
    px(ctx, 11, torsoY + 1 - armShift, 2, 3, primary, s);
  }

  // Legs
  const legY = torsoY + torsoH;
  if (char.id === 'glitch') {
    // Ghostly floating hem
    const wave = frameIndex % 2 === 0 ? 0 : 1;
    px(ctx, 5, legY, 2, 3 + wave, primary, s);
    px(ctx, 7, legY, 2, 4 - wave, secondary, s);
    px(ctx, 9, legY, 2, 3 + wave, primary, s);
  } else if (isJump) {
    px(ctx, 5, legY, 2, 2, primary, s);
    px(ctx, 9, legY - 1, 3, 2, primary, s);
  } else if (isLand) {
    px(ctx, 4, legY, 3, 2, primary, s);
    px(ctx, 9, legY, 3, 2, primary, s);
  } else if (isHurt) {
    px(ctx, 4, legY, 2, 3, primary, s);
    px(ctx, 10, legY, 2, 3, primary, s);
  } else {
    // 4-frame run cycle
    if (frameIndex === 0) {
      px(ctx, 5, legY, 2, 4, primary, s);
      px(ctx, 9, legY, 2, 3, primary, s);
    } else if (frameIndex === 1) {
      px(ctx, 4, legY, 2, 3, primary, s);
      px(ctx, 10, legY, 2, 4, primary, s);
    } else if (frameIndex === 2) {
      px(ctx, 6, legY, 2, 3, primary, s);
      px(ctx, 8, legY, 2, 4, primary, s);
    } else {
      px(ctx, 5, legY, 2, 4, primary, s);
      px(ctx, 10, legY - 1, 2, 3, primary, s);
    }
  }

  ctx.restore();
}

export function generateAllTextures(scene) {
  // 1. Particle pixel
  if (!scene.textures.exists('px_particle')) {
    const { canvas, ctx } = makeCanvas(8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 8, 8);
    scene.textures.addCanvas('px_particle', canvas);
  }

  // 2. Characters (7 frames x 48x48)
  for (const char of CHARACTERS) {
    const key = `char_${char.id}`;
    if (!scene.textures.exists(key)) {
      const { canvas, ctx } = makeCanvas(48 * 7, 48);
      for (let f = 0; f < 7; f++) {
        drawCharacterFrame(ctx, f * 48, char, f);
      }
      const tex = scene.textures.addCanvas(key, canvas);
      for (let f = 0; f < 7; f++) {
        tex.add(f, 0, f * 48, 0, 48, 48);
      }
    }

    if (!scene.anims.exists(`${char.id}_run`)) {
      scene.anims.create({
        key: `${char.id}_run`,
        frames: scene.anims.generateFrameNumbers(key, { start: 0, end: 3 }),
        frameRate: 12,
        repeat: -1,
      });
      scene.anims.create({
        key: `${char.id}_jump`,
        frames: [{ key, frame: 4 }],
        frameRate: 1,
      });
      scene.anims.create({
        key: `${char.id}_land`,
        frames: [{ key, frame: 5 }],
        frameRate: 1,
      });
      scene.anims.create({
        key: `${char.id}_hurt`,
        frames: [{ key, frame: 6 }],
        frameRate: 1,
      });
    }
  }

  // 3. Obstacles
  if (!scene.textures.exists('obs_spike')) {
    const { canvas, ctx } = makeCanvas(36, 42);
    // Twin neon spikes
    ctx.fillStyle = '#ff4d6d';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(4 + i, 42 - i * 6, 12 - i * 2, 6);
      ctx.fillRect(20 + i, 42 - i * 6, 12 - i * 2, 6);
    }
    ctx.fillStyle = '#fff0f3';
    ctx.fillRect(8, 12, 3, 24);
    ctx.fillRect(24, 12, 3, 24);
    ctx.fillStyle = '#590d22';
    ctx.fillRect(0, 36, 36, 6);
    scene.textures.addCanvas('obs_spike', canvas);
  }

  if (!scene.textures.exists('obs_barrier')) {
    const { canvas, ctx } = makeCanvas(34, 56);
    ctx.fillStyle = '#2b2d42';
    ctx.fillRect(2, 4, 30, 52);
    ctx.fillStyle = '#ff9e00';
    ctx.fillRect(4, 10, 26, 8);
    ctx.fillRect(4, 28, 26, 8);
    ctx.fillStyle = '#ff2a85';
    ctx.fillRect(0, 0, 34, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4, 2, 26, 2);
    scene.textures.addCanvas('obs_barrier', canvas);
  }

  if (!scene.textures.exists('obs_crate_double')) {
    const { canvas, ctx } = makeCanvas(64, 44);
    // Two side-by-side cyber crates
    [0, 32].forEach((x) => {
      ctx.fillStyle = '#3a0ca3';
      ctx.fillRect(x + 2, 4, 28, 40);
      ctx.fillStyle = '#7209b7';
      ctx.fillRect(x + 5, 7, 22, 34);
      ctx.fillStyle = '#f72585';
      ctx.fillRect(x + 8, 16, 16, 6);
      ctx.fillRect(x + 2, 4, 28, 3);
    });
    scene.textures.addCanvas('obs_crate_double', canvas);
  }

  if (!scene.textures.exists('obs_drone')) {
    const { canvas, ctx } = makeCanvas(44, 34);
    ctx.fillStyle = '#4a4e69';
    ctx.fillRect(6, 8, 32, 16);
    ctx.fillStyle = '#ff4d6d';
    ctx.fillRect(10, 13, 10, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(12, 15, 4, 2);
    // Thrusters
    ctx.fillStyle = '#00f5d4';
    ctx.fillRect(8, 24, 8, 6);
    ctx.fillRect(28, 24, 8, 6);
    // Top antenna
    ctx.fillStyle = '#ff2a85';
    ctx.fillRect(20, 2, 4, 6);
    scene.textures.addCanvas('obs_drone', canvas);
  }

  if (!scene.textures.exists('obs_tall_laser')) {
    const { canvas, ctx } = makeCanvas(28, 84);
    ctx.fillStyle = '#3c096c';
    ctx.fillRect(4, 0, 20, 84);
    ctx.fillStyle = '#ff2a85';
    ctx.fillRect(9, 4, 10, 76);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(12, 8, 4, 68);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(2, 76, 24, 8);
    scene.textures.addCanvas('obs_tall_laser', canvas);
  }

  // 4. Coins (4-frame spin)
  if (!scene.textures.exists('coin')) {
    const { canvas, ctx } = makeCanvas(28 * 4, 28);
    const widths = [20, 14, 6, 14];
    widths.forEach((w, idx) => {
      const cx = idx * 28 + 14;
      ctx.fillStyle = '#ff9e00';
      ctx.fillRect(cx - w / 2, 4, w, 20);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(cx - Math.max(2, w - 4) / 2, 6, Math.max(2, w - 4), 16);
      ctx.fillStyle = '#fff9db';
      ctx.fillRect(cx - Math.max(1, w / 4), 8, Math.max(2, w / 4), 10);
    });
    const tex = scene.textures.addCanvas('coin', canvas);
    for (let f = 0; f < 4; f++) {
      tex.add(f, 0, f * 28, 0, 28, 28);
    }
    scene.anims.create({
      key: 'coin_spin',
      frames: scene.anims.generateFrameNumbers('coin', { start: 0, end: 3 }),
      frameRate: 10,
      repeat: -1,
    });
  }

  // Bonus Ruby Coin (4-frame spin)
  if (!scene.textures.exists('bonus_coin')) {
    const { canvas, ctx } = makeCanvas(32 * 4, 32);
    const widths = [22, 16, 8, 16];
    widths.forEach((w, idx) => {
      const cx = idx * 32 + 16;
      ctx.fillStyle = '#ff2a85';
      ctx.fillRect(cx - w / 2, 4, w, 24);
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(cx - Math.max(2, w - 6) / 2, 7, Math.max(2, w - 6), 18);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 2, 9, 4, 12);
    });
    const tex = scene.textures.addCanvas('bonus_coin', canvas);
    for (let f = 0; f < 4; f++) {
      tex.add(f, 0, f * 32, 0, 32, 32);
    }
    scene.anims.create({
      key: 'bonus_coin_spin',
      frames: scene.anims.generateFrameNumbers('bonus_coin', { start: 0, end: 3 }),
      frameRate: 12,
      repeat: -1,
    });
  }

  // 5. Power-ups
  const powerupList = [
    { key: `powerup_${POWERUP_TYPES.SHIELD}`, color: POWERUP_CONFIG[POWERUP_TYPES.SHIELD].colorHex, symbol: 'S' },
    { key: `powerup_${POWERUP_TYPES.MAGNET}`, color: POWERUP_CONFIG[POWERUP_TYPES.MAGNET].colorHex, symbol: 'M' },
    { key: `powerup_${POWERUP_TYPES.DOUBLE}`, color: POWERUP_CONFIG[POWERUP_TYPES.DOUBLE].colorHex, symbol: '2X' },
    { key: `powerup_${POWERUP_TYPES.SLOWMO}`, color: POWERUP_CONFIG[POWERUP_TYPES.SLOWMO].colorHex, symbol: 'T' },
  ];

  for (const pu of powerupList) {
    if (!scene.textures.exists(pu.key)) {
      const { canvas, ctx } = makeCanvas(34, 34);
      ctx.fillStyle = '#0d0b1e';
      ctx.fillRect(2, 2, 30, 30);
      ctx.fillStyle = pu.color;
      ctx.fillRect(0, 4, 34, 26);
      ctx.fillRect(4, 0, 26, 34);
      ctx.fillStyle = '#161230';
      ctx.fillRect(4, 4, 26, 26);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pu.symbol, 17, 18);
      scene.textures.addCanvas(pu.key, canvas);
    }
  }

  // 6. Parallax Backgrounds & Ground
  if (!scene.textures.exists('bg_stars')) {
    const { canvas, ctx } = makeCanvas(GAME_WIDTH, GAME_HEIGHT);
    const grad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    grad.addColorStop(0, '#090714');
    grad.addColorStop(0.65, '#1b1538');
    grad.addColorStop(1, '#2b194d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Retro pixel moon/sun
    ctx.fillStyle = '#ff2a85';
    ctx.fillRect(730, 58, 84, 84);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(738, 66, 68, 42);
    // Scanline stripes on moon
    ctx.fillStyle = '#1b1538';
    ctx.fillRect(728, 108, 88, 5);
    ctx.fillRect(728, 122, 88, 6);

    // Deterministic stars
    for (let i = 0; i < 90; i++) {
      const sx = (i * 137 + 29) % GAME_WIDTH;
      const sy = (i * 89 + 17) % 340;
      const size = i % 5 === 0 ? 3 : 2;
      ctx.fillStyle = i % 3 === 0 ? '#00f5d4' : '#f4f4ff';
      ctx.fillRect(sx, sy, size, size);
    }
    scene.textures.addCanvas('bg_stars', canvas);
  }

  if (!scene.textures.exists('bg_city_far')) {
    const { canvas, ctx } = makeCanvas(GAME_WIDTH, 280);
    let x = 0;
    let i = 0;
    while (x < GAME_WIDTH) {
      const w = 44 + ((i * 23) % 48);
      const h = 80 + ((i * 53) % 165);
      ctx.fillStyle = '#151030';
      ctx.fillRect(x, 280 - h, w - 4, h);
      ctx.fillStyle = '#251d4d';
      ctx.fillRect(x, 280 - h, w - 4, 4);
      // Lit pixel windows
      ctx.fillStyle = i % 2 === 0 ? '#3b336b' : '#5e2b7a';
      for (let wy = 280 - h + 14; wy < 260; wy += 16) {
        for (let wx = x + 8; wx < x + w - 12; wx += 12) {
          if ((wx + wy) % 3 !== 0) {
            ctx.fillRect(wx, wy, 5, 7);
          }
        }
      }
      x += w;
      i += 1;
    }
    scene.textures.addCanvas('bg_city_far', canvas);
  }

  if (!scene.textures.exists('bg_city_near')) {
    const { canvas, ctx } = makeCanvas(GAME_WIDTH, 200);
    let x = 0;
    let i = 0;
    while (x < GAME_WIDTH) {
      const w = 60 + ((i * 31) % 52);
      const h = 55 + ((i * 37) % 115);
      ctx.fillStyle = '#1d1640';
      ctx.fillRect(x, 200 - h, w - 6, h);
      ctx.fillStyle = i % 3 === 0 ? PALETTE.neonCyanHex : PALETTE.neonPinkHex;
      ctx.fillRect(x, 200 - h, w - 6, 3);
      x += w;
      i += 1;
    }
    scene.textures.addCanvas('bg_city_near', canvas);
  }

  if (!scene.textures.exists('ground_tile')) {
    const { canvas, ctx } = makeCanvas(128, GROUND_HEIGHT);
    ctx.fillStyle = '#120e29';
    ctx.fillRect(0, 0, 128, GROUND_HEIGHT);
    // Neon top rail
    ctx.fillStyle = PALETTE.neonCyanHex;
    ctx.fillRect(0, 0, 128, 4);
    ctx.fillStyle = '#06d6a0';
    ctx.fillRect(0, 4, 128, 4);
    // Cyber grid blocks
    ctx.fillStyle = '#251e4f';
    for (let gx = 0; gx < 128; gx += 32) {
      ctx.fillRect(gx, 12, 2, GROUND_HEIGHT - 12);
    }
    ctx.fillRect(0, 34, 128, 2);
    ctx.fillRect(0, 60, 128, 2);
    scene.textures.addCanvas('ground_tile', canvas);
  }
}
