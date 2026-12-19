export default function Loading() {
  return (
    <div className="flex justify-center items-center h-full w-full flex-col py-12">
      <div
        role="status"
        aria-label="Loading"
        className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin"
      />
    </div>
  );
}
