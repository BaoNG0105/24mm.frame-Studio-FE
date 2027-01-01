import aboutImage from '@/assets/images/about.png';

const asset = (name) => `${import.meta.env.BASE_URL}studio/${name}`;

export const studio = {
  about: aboutImage,
  reel: asset('showreel.mp4'),
  email: import.meta.env.VITE_STUDIO_EMAIL || 'hello@24mmframe.example',
};

export const projects = [
  { id: 'midnight', type: 'video', image: asset('midnight.jpg'), video: asset('midnight.mp4') },
  { id: 'still', type: 'photo', image: asset('stillness.jpg'), photos: [asset('stillness-detail.jpg')] },
  { id: 'amber', type: 'photo', image: asset('amber.jpg'), photos: [asset('amber-detail.jpg')] },
];

