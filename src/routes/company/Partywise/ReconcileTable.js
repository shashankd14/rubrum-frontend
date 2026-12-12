import React from "react";
import { Table } from "antd";

const ReconcileTable = (props) => {
  const { reconcileData } = props;

  const columns = [
    {
      title: "In-Weight",
      dataIndex: "netweight",
      key: "netweight",
    },
    {
      title: "Out-Weight",
      dataIndex: "dispatchedweight",
      key: "dispatchedweight",
    },
    {
      title: "InStock-Weight",
      dataIndex: "instockweight",
      key: "instockweight",
    },
    {
      title: "FG",
      dataIndex: "fgqty",
      key: "fgqty",
    },
    {
      title: "WIP",
      dataIndex: "wipqty",
      key: "wipqty",
      render: (val) => Number(val).toFixed(2),
    },
    {
      title: "Total Processed Weight",
      render: (text, record) =>
        (Number(record.fgqty) + Number(record.wipqty)).toFixed(2),
    },
    {
      title: "Unprocessed",
      dataIndex: "unprocessedweight",
      key: "unprocessedweight",
      render: (val) => Number(val).toFixed(2),
    },
    {
      title: "Balance",
      render: (text, record) =>
        (
          Number(record?.instockweight) -
          (Number(record.fgqty) +
            Number(record.wipqty) +
            Number(record.unprocessedweight))
        ).toFixed(2),
    },
  ];
  return (
    <>
      {reconcileData?.length && (
        <Table
          columns={columns}
          className="gx-table-responsive"
          dataSource={reconcileData}
          pagination={false}
        />
      )}
    </>
  );
};

export default ReconcileTable;
