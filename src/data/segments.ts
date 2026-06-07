import { TrainingSegment } from '@/types';

function generateDrumBeats(duration: number, bpm: number, startOffset: number = 0) {
  const interval = 60000 / bpm;
  const beats: { index: number; time: number }[] = [];
  let time = startOffset;
  let index = 0;

  while (time < duration) {
    beats.push({ index, time: Math.round(time) });
    time += interval;
    index++;
  }

  return beats;
}

function generateBreathingPoints(duration: number, breathInterval: number, startOffset: number = 0) {
  const points: { index: number; time: number; type: 'inhale' | 'exhale' }[] = [];
  let time = startOffset;
  let index = 0;
  let isInhale = true;

  while (time < duration) {
    points.push({ index, time: Math.round(time), type: isInhale ? 'inhale' : 'exhale' });
    time += breathInterval;
    index++;
    isInhale = !isInhale;
  }

  return points;
}

export const trainingSegments: TrainingSegment[] = [
  {
    id: 'beginner-60bpm',
    name: '入门节奏 - 60 BPM',
    description: '适合初学者的基础节奏训练，慢速鼓点配合稳定呼吸',
    audioFile: '',
    duration: 30000,
    drumBeats: generateDrumBeats(30000, 60),
    breathingPoints: generateBreathingPoints(30000, 2000),
  },
  {
    id: 'standard-80bpm',
    name: '标准节奏 - 80 BPM',
    description: '龙舟训练常用节奏，鼓点清晰，呼吸配合划桨动作',
    audioFile: '',
    duration: 45000,
    drumBeats: generateDrumBeats(45000, 80),
    breathingPoints: generateBreathingPoints(45000, 1500),
  },
  {
    id: 'race-100bpm',
    name: '比赛节奏 - 100 BPM',
    description: '高强度比赛节奏，考验反应速度和节奏稳定性',
    audioFile: '',
    duration: 60000,
    drumBeats: generateDrumBeats(60000, 100),
    breathingPoints: generateBreathingPoints(60000, 1200),
  },
  {
    id: 'sprint-120bpm',
    name: '冲刺节奏 - 120 BPM',
    description: '最后冲刺节奏，高频鼓点，挑战极限反应',
    audioFile: '',
    duration: 20000,
    drumBeats: generateDrumBeats(20000, 120),
    breathingPoints: generateBreathingPoints(20000, 1000),
  },
];

export function getSegmentById(id: string): TrainingSegment | undefined {
  return trainingSegments.find((s) => s.id === id);
}
