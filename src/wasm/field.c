// The dot engine behind the moving marks and the pointer trail.
// Built by scripts/build-wasm.sh into assets/wasm/field.wasm (which is committed, the site deploys without a compiler).
// Two systems share this file: the mark (dots that hold a shape and give way to the pointer) and the trail (short-lived dots).

#define EXPORT(name) __attribute__((export_name(name)))
#define MAX_MARK 4096
#define MAX_TRAIL 640

static float mx[MAX_MARK], my[MAX_MARK], mvx[MAX_MARK], mvy[MAX_MARK];
static float tx[MAX_MARK], ty[MAX_MARK], tc[MAX_MARK];
static float spring[MAX_MARK], phase[MAX_MARK], wait[MAX_MARK];
static float next_shape[MAX_MARK * 3];
static float mark_out[MAX_MARK * 4];

static float px[MAX_TRAIL], py[MAX_TRAIL], pvx[MAX_TRAIL], pvy[MAX_TRAIL];
static float life[MAX_TRAIL], span[MAX_TRAIL], psize[MAX_TRAIL], pink[MAX_TRAIL];
static float trail_out[MAX_TRAIL * 4];
static int trail_at = 0;

static unsigned seed = 0x9e3779b9u;
static float rnd(void) {
  seed ^= seed << 13;
  seed ^= seed >> 17;
  seed ^= seed << 5;
  return (float)(seed & 0xffffffu) * (1.0f / 16777216.0f);
}

static inline float wave(float a) {
  a = a * 0.15915494f;
  a = a - __builtin_floorf(a + 0.5f);
  float b = a * (8.0f - 16.0f * __builtin_fabsf(a));
  return b * (0.775f + 0.225f * __builtin_fabsf(b));
}

EXPORT("shape") float *shape(void) { return next_shape; }
EXPORT("mark") float *mark(void) { return mark_out; }
EXPORT("trail") float *trail(void) { return trail_out; }

// Drop n dots at random over a w by h area that starts at x, y.
EXPORT("scatter") void scatter(int n, float x, float y, float w, float h) {
  for (int i = 0; i < n; i++) {
    mx[i] = x + rnd() * w;
    my[i] = y + rnd() * h;
    mvx[i] = mvy[i] = 0.0f;
    tx[i] = mx[i];
    ty[i] = my[i];
    tc[i] = 0.0f;
    spring[i] = 46.0f + rnd() * 58.0f;
    phase[i] = rnd() * 6.2831853f;
    wait[i] = 1e9f;
  }
}

// Move to the shape written into next_shape (x, y, ink per dot). It sweeps from left to right.
EXPORT("morph") void morph(int n, float now, float left, float width, float sweep) {
  for (int i = 0; i < n; i++) {
    float across = (next_shape[i * 3] - left) / width;
    wait[i] = now + across * sweep + rnd() * 0.12f;
  }
}

EXPORT("shock") void shock(int n, float x, float y, float power) {
  for (int i = 0; i < n; i++) {
    float dx = mx[i] - x, dy = my[i] - y;
    float d2 = dx * dx + dy * dy + 60.0f;
    float d = __builtin_sqrtf(d2);
    float f = power / (1.0f + d2 * 0.00012f) / d;
    mvx[i] += dx * f * (0.7f + rnd() * 0.6f);
    mvy[i] += dy * f * (0.7f + rnd() * 0.6f);
  }
}

// One step. Returns how much is still moving, so the page can stop drawing when the dots are at rest.
EXPORT("step_mark")
float step_mark(int n, float dt, float now, float x, float y, float vx, float vy, float reach, float dot) {
  float r2max = reach * reach, inv = reach > 0.0f ? 1.0f / r2max : 0.0f, moving = 0.0f;
  float hold = 1.0f - 8.6f * dt;
  if (hold < 0.0f) hold = 0.0f;
  for (int i = 0; i < n; i++) {
    if (now >= wait[i]) {
      tx[i] = next_shape[i * 3];
      ty[i] = next_shape[i * 3 + 1];
      tc[i] = next_shape[i * 3 + 2];
      wait[i] = 1e9f;
    }
    float gx = tx[i] - mx[i], gy = ty[i] - my[i];
    float far = gx * gx + gy * gy;
    float loose = far * 0.0009f;
    if (loose > 1.0f) loose = 1.0f;
    float ax = gx * spring[i] + wave(my[i] * 0.021f + now * 1.7f + phase[i]) * 420.0f * loose;
    float ay = gy * spring[i] + wave(mx[i] * 0.019f - now * 1.4f + phase[i]) * 420.0f * loose;
    float dx = mx[i] - x, dy = my[i] - y;
    float d2 = dx * dx + dy * dy;
    float near = 1.0f - d2 * inv;
    if (near < 0.0f || reach <= 0.0f) near = 0.0f;
    near *= near;
    float push = near * 5200.0f / (__builtin_sqrtf(d2) + 6.0f);
    ax += dx * push - dy * push * 0.42f + vx * near * 5.0f;
    ay += dy * push + dx * push * 0.42f + vy * near * 5.0f;
    mvx[i] = (mvx[i] + ax * dt) * hold;
    mvy[i] = (mvy[i] + ay * dt) * hold;
    mx[i] += mvx[i] * dt;
    my[i] += mvy[i] * dt;
    float speed = __builtin_fabsf(mvx[i]) + __builtin_fabsf(mvy[i]);
    if (speed > moving) moving = speed;
    if (wait[i] < 1e8f) moving = 1e6f;
    float grow = speed * 0.0022f;
    if (grow > 0.55f) grow = 0.55f;
    mark_out[i * 4] = mx[i];
    mark_out[i * 4 + 1] = my[i];
    mark_out[i * 4 + 2] = dot * (1.0f + near * 0.7f + grow);
    mark_out[i * 4 + 3] = tc[i];
  }
  return moving;
}

// Add dots to the trail. ink picks the colour: 0 for the accent, 1 for white.
EXPORT("spill")
void spill(int count, float x, float y, float vx, float vy, float burst, float size, float seconds, float ink) {
  for (int k = 0; k < count; k++) {
    int i = trail_at;
    trail_at = (trail_at + 1) % MAX_TRAIL;
    float a = rnd() * 6.2831853f, s = burst * (0.25f + rnd() * 0.75f);
    px[i] = x + wave(a) * 2.0f;
    py[i] = y + wave(a + 1.5707963f) * 2.0f;
    pvx[i] = vx * (0.5f + rnd() * 0.5f) + wave(a + 1.5707963f) * s;
    pvy[i] = vy * (0.5f + rnd() * 0.5f) + wave(a) * s;
    span[i] = life[i] = seconds * (0.55f + rnd() * 0.45f);
    psize[i] = size * (0.45f + rnd() * 0.55f);
    pink[i] = ink;
  }
}

// One step for the trail. Living dots are packed to the front of trail_out. Returns how many there are.
EXPORT("step_trail") int step_trail(float dt, float now) {
  int alive = 0;
  float drag = 1.0f - 3.4f * dt;
  if (drag < 0.0f) drag = 0.0f;
  for (int i = 0; i < MAX_TRAIL; i++) {
    if (life[i] <= 0.0f) continue;
    life[i] -= dt;
    if (life[i] <= 0.0f) continue;
    float left = life[i] / span[i];
    pvx[i] = pvx[i] * drag + wave(py[i] * 0.017f + now * 2.1f) * 90.0f * dt;
    pvy[i] = pvy[i] * drag + wave(px[i] * 0.015f - now * 1.8f) * 90.0f * dt;
    px[i] += pvx[i] * dt;
    py[i] += pvy[i] * dt;
    float show = left * 1.5f;
    if (show > 1.0f) show = 1.0f;
    float *o = trail_out + alive * 4;
    o[0] = px[i];
    o[1] = py[i];
    o[2] = psize[i] * (0.3f + 0.7f * left);
    o[3] = show * 0.98f + 2.0f * pink[i];
    alive++;
  }
  return alive;
}
