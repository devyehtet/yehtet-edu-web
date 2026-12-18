import '@/lib/shan-texts';
import { Course, courseMetadata } from '@/views/Course';

export const metadata = courseMetadata('shn');

export default function Page() {
  return <Course lang="shn" />;
}
