import QuestBoard from "@/components/QuestBoard";
import { events } from "@/lib/sample-data";

export default function EventsPage() {
  return <QuestBoard events={events} />;
}
