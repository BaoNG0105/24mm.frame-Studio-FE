import aboutImage from '@/assets/images/about.png';
import member1 from '@/assets/images/members/member-1.jpg';
import member2 from '@/assets/images/members/member-2.jpg';

const asset = (name) => `${import.meta.env.BASE_URL}studio/${name}`;
const pexelsImage = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200`;

export const studio = {
  hero: asset('hero.jpg'),
  about: aboutImage,
  reel: asset('showreel.mp4'),
  email: import.meta.env.VITE_STUDIO_EMAIL || 'hello@24mmframe.example',
};

export const services = [
  { id: 'yearbook', image: pexelsImage(29718375) },
  { id: 'graduation', image: pexelsImage(31040310) },
  { id: 'student-film', image: studio.hero },
  { id: 'concept', image: asset('stillness.jpg') },
  { id: 'events', image: pexelsImage(38786004) },
];

export const projects = [
  { id: 'midnight', type: 'video', image: asset('midnight.jpg'), video: asset('midnight.mp4') },
  { id: 'still', type: 'photo', image: asset('stillness.jpg'), photos: [asset('stillness-detail.jpg')] },
  { id: 'amber', type: 'photo', image: asset('amber.jpg'), photos: [asset('amber-detail.jpg')] },
];

export const members = [
  { id: 'member-1', name: 'Nguyễn Tri Nhân', image: member1, work: ['midnight', 'amber'] },
  { id: 'member-2', name: 'Akiraa', image: member2, work: ['still', 'amber'] },
  { id: 'member-3', name: 'Trần Gia Huy', image: member2, work: ['midnight', 'still'] },
  { id: 'member-4', name: 'Lê Minh Khang', image: member2, work: ['midnight'] },
  { id: 'member-5', name: 'Phạm Mai Anh', image: member2, work: ['still', 'amber'] },
  { id: 'member-6', name: 'Võ Quốc Bảo', image: member2, work: ['midnight', 'amber'] },
];
