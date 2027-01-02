import aboutImage from '@/assets/images/about.png';
import partner1 from '@/assets/images/partners/partner-1.jpg';
import partner2 from '@/assets/images/partners/partner-2.jpg';
import partner3 from '@/assets/images/partners/partner-3.jpg';
import partner4 from '@/assets/images/partners/partner-4.jpg';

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

export const partners = [
  { image: partner1, href: 'https://www.facebook.com/share/p/1GG5xDfKeE/?mibextid=wwXIfr' },
  { image: partner2, href: 'https://www.facebook.com/share/p/1f6JSZxfVg/?mibextid=wwXIfr' },
  { image: partner3, href: 'https://www.facebook.com/share/p/1b5kckWL8V/?mibextid=wwXIfr' },
  { image: partner4, href: 'https://www.facebook.com/share/p/1Eb1phCbmz/?mibextid=wwXIfr' },
];

