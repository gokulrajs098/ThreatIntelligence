import React from "react";
import { fetchThreatFeeds } from "../api/iocApi";

const FetchButton = ({ onFetch }) => {
  const handleClick = async () => {
    await fetchThreatFeeds();
    onFetch();
  };

  return (
    <button className="fetch-btn" onClick={handleClick}>
      Fetch Threat Feeds
    </button>
  );
};

export default FetchButton;
