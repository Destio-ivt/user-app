import UserTable from './components/UserTable';
import { getUsersAction } from './actions';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const users = await getUsersAction();

  return (
    <main className="container mx-auto p-6">
      <UserTable initialUsers={users} />
    </main>
  );
}
