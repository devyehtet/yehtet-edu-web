import { Course, courseMetadata } from '@/views/Course';

export const metadata = courseMetadata('my');

export default function Page() {
  return <Course lang="my" />;
}
