import { Card, type CardProps } from "antd";

const CARD_HEIGHT = 130;

export default function AdminKpiCard({
  className,
  style,
  ...props
}: CardProps) {
  return (
    <Card
      {...props}
      className={className}
      style={{ ...style, height: CARD_HEIGHT }}
    />
  );
}
