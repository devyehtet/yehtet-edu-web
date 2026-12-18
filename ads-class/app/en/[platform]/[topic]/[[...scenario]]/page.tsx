import { Topic, topicMetadata, topicParams } from '@/views/Topic';
import type { TopicParams } from '@/views/Topic';

export const dynamicParams = false;
export const generateStaticParams = topicParams;
export const generateMetadata = ({ params }: TopicParams) => topicMetadata('en', params);

export default function Page({ params }: TopicParams) {
  return <Topic lang="en" params={params} />;
}
