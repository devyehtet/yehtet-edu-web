import { Course, courseMetadata } from '@/views/Course';

export const metadata = courseMetadata('en');

export default function Page() {
  return <Course lang="en" />;
}
