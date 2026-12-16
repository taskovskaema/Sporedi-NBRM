import { DataStatus } from './DataStatus';

type OfflineNoticeProps = { feed: { isError: boolean; dataUpdatedAt: number } };

export function OfflineNotice({ feed }: OfflineNoticeProps) {
  return feed.isError ? <DataStatus updatedAt={feed.dataUpdatedAt} isOffline /> : null;
}
