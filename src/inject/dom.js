/**
 * Wraps a given DOM node (e.g., a text node) in a new HTML element.
 *
 * @param {Node} node The node to wrap.
 * @param {string} wrapperTag The tag name of the new wrapper element (e.g., 'span', 'div').
 * @returns {Element|null} The new wrapper element, or null if the node has no parent.
 */
export function wrapNodeInElement(node, wrapperTag) {
  // Ensure the node has a parent to interact with the DOM structure
  if (!node.parentNode) {
    return null;
  }

  // 1. Create the new wrapper element
  const wrapper = document.createElement(wrapperTag);

  // 2. Insert the wrapper element into the DOM immediately before the original node
  node.parentNode.insertBefore(wrapper, node);

  // 3. Move the original node inside the wrapper
  wrapper.appendChild(node);

  return wrapper;
}
