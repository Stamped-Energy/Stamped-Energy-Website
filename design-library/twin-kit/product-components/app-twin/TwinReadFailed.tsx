import Link from "next/link";

/** Live mode with no twin read: say so plainly, and show nothing guessed in its place. */
export function TwinReadFailed({ what }: { what: string }) {
  return (
    <div className="twin-readfail" role="alert" data-testid="twin-read-failed">
      <p className="twin-readfail-t">Could not read the plant twin</p>
      <p>No twin snapshot answered from this plant&apos;s read API, so {what} cannot be shown. Nothing has been guessed in its place.</p>
      <Link className="btn btn-sm" href="/plant/northfield?tab=coverage">Open data health</Link>
    </div>
  );
}
