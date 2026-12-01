'use strict';

function analysisWindow(clipSeconds) {
 const target = Math.max(1, Number(clipSeconds) || 30);
 const overlap = Math.min(15, target / 2);
 return { target, overlap, window: target + overlap };
}

function selectMoment(result, duration, target, absoluteStart, previous) {
 const start = Number(result.inicio_segundos), end = Number(result.fim_segundos);
 if (!Number.isFinite(start) || !Number.isFinite(end) || !Number.isFinite(duration) || !Number.isFinite(target) || duration <= 0 || target <= 0 || start < 0 || end > duration + 0.5) return null;
 const boundedEnd = Math.min(end, duration);
 if (boundedEnd - start < 3 || boundedEnd - start > target) return null;
 const momentStart = absoluteStart + start, momentEnd = absoluteStart + boundedEnd;
 if (previous.some(item => Math.max(0, Math.min(momentEnd, item.end) - Math.max(momentStart, item.start)) >= Math.min(momentEnd - momentStart, item.end - item.start) * 0.5)) return null;
 const length = Math.min(target, duration);
 const clipStart = Math.max(0, Math.min(start - Math.max(0, length - (boundedEnd - start)) / 2, duration - length));
 return { start: clipStart, length, momentStart, momentEnd };
}

module.exports = { analysisWindow, selectMoment };
