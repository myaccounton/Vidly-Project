import React from "react";

const ListGroup = ({
  items,
  textProperty = "name",
  valueProperty = "_id",
  selectedItem,
  onItemSelect,
}) => {
  return (
    <ul className="m-0 list-none space-y-2 p-0">
      {items.map((item) => {
        const isSelected = selectedItem
          ? item[valueProperty] === selectedItem[valueProperty]
          : !item[valueProperty];

        return (
          <li
            onClick={() => onItemSelect(item)}
            key={item[valueProperty]}
            role="button"
            className={
              isSelected
                ? "clickable rounded-lg bg-blue-600/20 px-3 py-2 text-sm font-medium text-blue-200 transition"
                : "clickable rounded-lg bg-gray-800 px-3 py-2 text-sm text-gray-300 transition hover:bg-gray-700"
            }
          >
            {item[textProperty]}
          </li>
        );
      })}
    </ul>
  );
};

export default ListGroup;
