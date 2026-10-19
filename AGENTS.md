# Architecture rules

- Initialize homepage-specific advertising in the index route's client effect, with script-element cleanup on unmount, rather than in the shared root shell so other entry pages do not load it.
- Use the shared pageHead helper for static leaf metadata; root holds only sitewide defaults so canonical and social tags cannot conflict between pages.