import { FAQS } from '../data/roveData';
import { Icon } from './Icons';

export function HelpSheet() {
  return (
    <>
      {FAQS.map((item) => (
        <details key={item.question}>
          <summary>
            {item.question}
            <Icon name="down" />
          </summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </>
  );
}
