# Architecture rules

- Initialize homepage-specific advertising in the index route's client effect, with script-element cleanup on unmount, rather than in the shared root shell so other entry pages do not load it.