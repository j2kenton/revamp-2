/**
 * Conference Rooms Page
 *
 * Displays the conference room capacity graph feature.
 */

import { ConferenceRoomCapacityGraph } from '@/components/conference-rooms';

export default function ConferenceRoomsPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12">
      <div className="container mx-auto px-4">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">
            Conference Rooms
          </h1>
          <p className="text-slate-600">
            View total capacity by label. Use the filter to select specific
            labels.
          </p>
        </header>

        <ConferenceRoomCapacityGraph />
      </div>
    </main>
  );
}
