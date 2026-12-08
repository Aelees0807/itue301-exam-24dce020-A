import parcelEvents from "../events/parcelEvents.js";

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on("parcel-booked", async (payload) => {
  try {
    const { trackingId, destinationCity, customerEmail } = payload || {};
    console.log(
      `[NOTIFY] start [${new Date().toISOString()}] trackingId=${trackingId} destination=${destinationCity} email=${customerEmail}`
    );

    // Simulate 2-second SMS gateway call
    await delay(2000);

    console.log(
      `[NOTIFY] done  [${new Date().toISOString()}] SMS sent for ${trackingId} to ${customerEmail}`
    );
  } catch (err) {
    console.error(
      `[NOTIFY] error [${new Date().toISOString()}]`,
      err?.message || err
    );
  }
});

// Prevent unhandled EventEmitter 'error' events from crashing the process
parcelEvents.on("error", (err) => {
  console.error(
    `[NOTIFY] emitter error [${new Date().toISOString()}]`,
    err?.message || err
  );
});
