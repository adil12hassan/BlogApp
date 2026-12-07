import { ArrowUpRight, RefreshCw, Layers3 } from "lucide-react";
import { CardSkeletons } from "./LoadingSkeleton";

export default function CollectionState({
  loading,
  error,
  empty,
  retry,
  noun = "items",
}) {
  if (loading) return <CardSkeletons />;
  if (!error && !empty) return null;
  return (
    <div className="collection-state" role={error ? "alert" : "status"}>
      <span className="state-icon">
        <Layers3 size={24} />
      </span>
      <div>
        <h3>
          {error ? "A brief interruption." : `A new chapter is on its way.`}
        </h3>
        <p>
          {error ||
            `Published ${noun} will appear here. Explore the rest of the site in the meantime.`}
        </p>
      </div>
      {error && (
        <button className="btn-outline" onClick={retry}>
          <RefreshCw size={14} /> Try again
        </button>
      )}
      {!error && (
        <ArrowUpRight className="state-arrow" size={24} aria-hidden="true" />
      )}
    </div>
  );
}
