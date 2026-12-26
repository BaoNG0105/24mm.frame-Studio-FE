import { z } from 'zod';

export const emptyRegistration = {
  fullName: '',
  gender: '',
  dob: '',
  email: '',
  phone: '',
  address: '',
  password: '',
  confirmPassword: '',
};

const emailSchema = z.email();
const dateSchema = z.iso.date();
const fullNamePattern = /^\p{L}[\p{L}\p{M}]*(?: +\p{L}[\p{L}\p{M}]*)*$/u;
const vietnamesePhonePattern = /^(?:0|\+84)(?:[35789]\d{8}|2\d{9})$/;

export function getPasswordRequirements(password) {
  return {
    length: password.length >= 8,
    uppercase: /\p{Lu}/u.test(password),
    number: /\p{Nd}/u.test(password),
    special: /[\p{P}\p{S}]/u.test(password),
  };
}

function meetsPasswordRequirements(password) {
  return Object.values(getPasswordRequirements(password)).every(Boolean);
}

export function getPasswordStrength(password) {
  if (!password.trim()) return 0;
  if (!meetsPasswordRequirements(password)) return 1;
  return password.length >= 12 && /\p{Ll}/u.test(password) ? 3 : 2;
}

export function getLatestBirthDate() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const year = String(yesterday.getFullYear()).padStart(4, '0');
  const month = String(yesterday.getMonth() + 1).padStart(2, '0');
  const day = String(yesterday.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validateRegistration({ fullName, dob = '', email, phone, password, confirmPassword }) {
  const errors = {};
  const name = fullName.trim();
  const emailAddress = email.trim();
  const phoneNumber = phone.trim().replace(/[\s().-]/g, '');

  if (!name) errors.fullName = 'requiredField';
  else if (!fullNamePattern.test(name)) errors.fullName = 'invalidFullName';

  if (dob && (!dateSchema.safeParse(dob).success || dob > getLatestBirthDate())) errors.dob = 'invalidDob';

  if (!emailAddress) errors.email = 'requiredField';
  else if (!emailSchema.safeParse(emailAddress).success) errors.email = 'invalidEmail';

  if (!phone.trim()) errors.phone = 'requiredField';
  else if (!vietnamesePhonePattern.test(phoneNumber)) errors.phone = 'invalidPhone';

  if (!password.trim()) errors.password = 'requiredField';
  else if (!meetsPasswordRequirements(password)) errors.password = 'passwordHint';

  if (!confirmPassword.trim()) errors.confirmPassword = 'requiredField';
  else if (confirmPassword !== password) errors.confirmPassword = 'passwordMismatch';

  return errors;
}
