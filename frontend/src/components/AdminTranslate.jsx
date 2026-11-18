import { cloneElement, isValidElement } from 'react';
import { useI18n } from '../context/I18nContext';

const translatableProps = new Set([
  'actionLabel',
  'aria-label',
  'cancelText',
  'confirmText',
  'label',
  'message',
  'placeholder',
  'subtitle',
  'title',
]);

function translateNode(node, ta) {
  if (typeof node === 'string') return ta(node);
  if (Array.isArray(node)) return node.map((item) => translateNode(item, ta));
  if (!isValidElement(node)) return node;

  const props = {};
  for (const [name, value] of Object.entries(node.props)) {
    if (name === 'children') {
      props.children = translateNode(value, ta);
    } else if (translatableProps.has(name) && typeof value === 'string') {
      props[name] = ta(value);
    }
  }
  return cloneElement(node, props);
}

function AdminTranslate({ children }) {
  const { ta } = useI18n();
  return translateNode(children, ta);
}

export default AdminTranslate;
