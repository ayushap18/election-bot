// @ts-check
const root = document.querySelector('#apiDocs');

function create(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(options)) {
    if (key === 'className') node.className = String(value);
    else if (key === 'text') node.textContent = String(value);
    else node.setAttribute(key, String(value));
  }
  for (const child of children) node.append(child);
  return node;
}

fetch('/api/openapi')
  .then((response) => response.json())
  .then((spec) => {
    root.replaceChildren();
    for (const [path, methods] of Object.entries(spec.paths || {})) {
      const card = create('details', { className: 'timeline-card', open: true });
      card.append(create('summary', { text: path }));
      const body = create('div', { className: 'timeline-body' });
      for (const [method, operation] of Object.entries(methods)) {
        body.append(create('h2', { text: `${method.toUpperCase()} - ${operation.summary || ''}` }));
        if (operation.responses)
          body.append(
            create('p', { className: 'card-meta', text: `Responses: ${Object.keys(operation.responses).join(', ')}` })
          );
      }
      card.append(body);
      root.append(card);
    }
  })
  .catch((error) => {
    root.replaceChildren(create('p', { text: error.message }));
  });
