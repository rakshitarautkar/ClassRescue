import { useApp } from "../context/AppContext";
import NoticeBox from "../components/NoticeBox";
import { Empty } from "../components/ui";

export default function Notifications() {
  const { notices } = useApp();
  return notices.length ? notices.map((n) => <NoticeBox key={n.id} title={n.title} text={n.text} />) : <Empty>No notices yet. Apply a suggestion to create one.</Empty>;
}
