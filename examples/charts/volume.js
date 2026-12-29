// The consumer supplies newest-first buckets, explicit coverage and a UTC start.
function volume(tasks, newest, covered) {
  const points = [[], []];
  for (let i = covered.length - 1; i >= 0; i--) {
    const x = newest - i * 3600000;
    const sums = [0, 0];
    for (const task of tasks) {
      const { total, failed } = task[i] ?? { total: 0, failed: 0 };
      if (
        !Number.isSafeInteger(total) ||
        !Number.isSafeInteger(failed) ||
        failed < 0 ||
        total < failed
      )
        throw Error('Invalid bucket');
      sums[0] += total - failed;
      sums[1] += failed;
    }
    sums.forEach((v, j) => points[j].push({ x, y: covered[i] ? v : null }));
  }
  return points.map((p, i) => ({
    points: p,
    id: i ? 'failed' : 'ok',
    label: i ? 'Fallos' : 'Éxitos',
    tone: i ? 'danger' : 'success',
  }));
}
