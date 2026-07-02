export default function GalleryView({ params }: { params: { id: string } }) {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Gallery View</h1>
      <p>Gallery ID: {params.id}</p>
    </div>
  );
}
