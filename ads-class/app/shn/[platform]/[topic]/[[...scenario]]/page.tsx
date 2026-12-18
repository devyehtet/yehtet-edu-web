import '@/lib/shan-texts';
import { Topic, topicMetadata, topicParams } from '@/views/Topic';
import type { TopicParams } from '@/views/Topic';

export const dynamicParams = false;
export const generateStaticParams = topicParams;
export const generateMetadata = ({ params }: TopicParams) => topicMetadata('shn', params);
export default function Page({ params }: TopicParams) { return <Topic lang="shn" params={params} />; }
