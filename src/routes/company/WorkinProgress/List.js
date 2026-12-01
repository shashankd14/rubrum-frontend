import React, { useEffect, useState } from "react";
import { connect } from "react-redux";
import { Button, Card, Select, Table } from "antd";
import moment from "moment";
import SearchBox from "../../../components/SearchBox";
import IntlMessages from "../../../util/IntlMessages";
import { fetchWIPInwardList } from "../../../appRedux/actions";
import { sidebarMenuItems } from "../../../constants";

const workInProgressMenuConstants = {
  finish: "Finish",
};
const Option = Select.Option;

function List(props) {
  const [sortedInfo, setSortedInfo] = useState({
    order: "descend",
    columnKey: "age",
  });
  const [filteredInfo, setFilteredInfo] = useState(null);
  const [searchValue, setSearchValue] = useState("");
  const [selectedParty, setSelectedParty] = useState("");

  const [pageNo, setPageNo] = React.useState(1);
  const [totalPageItems, setTotalItems] = React.useState(0);

  const [menuWorkInProgressLabelList, setMenuWorkInProgressLabelList] =
    useState([]);

  const { totalItems } = props.inward;

  const columns = [
    {
      title: "Coil Number",
      dataIndex: "coilNumber",
      key: "coilNumber",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "coilNumber" && sortedInfo.order,
    },
    {
      title: "Party Name",
      dataIndex: "partyName",
      key: "partyName",
      sorter: true,
      sortOrder: sortedInfo.columnKey === "partyName" && sortedInfo.order,
    },
    {
      title: "Inward Date",
      dataIndex: "dReceivedDate",
      render(value) {
        return moment(value).format("Do MMM YYYY");
      },
      key: "dReceivedDate",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "dReceivedDate" && sortedInfo.order,
    },
    {
      title: "Material",
      dataIndex: "materialDesc",
      key: "materialDesc",
      filteredValue: filteredInfo ? filteredInfo["materialDesc"] : null,
      onFilter: (value, record) => record.materialDesc == value,
      filters:
        props.inward?.wipList?.length > 0
          ? [
              ...new Set(
                props.inward?.wipList.map((item) => item?.materialDesc),
              ),
            ].map((material) => ({
              text: material,
              value: material,
            }))
          : [],
    },
    {
      title: "Status",
      dataIndex: "inwardStatus",
      key: "inwardStatus",
      filters: [],
    },
    {
      title: "Thickness",
      dataIndex: "fthickness",
      key: "fthickness",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "fthickness" && sortedInfo.order,
    },
    {
      title: "Weight",
      dataIndex: "grossWeight",
      key: "grossWeight",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "grossWeight" && sortedInfo.order,
    },
    // {
    //   title: "Classification",
    //   dataIndex: "packetClassification.classificationName",
    //   key: "packetClassification.classificationName",
    // },
    // {
    //   title: "End User Tags",
    //   dataIndex: "endUserTagsentity.tagName",
    //   key: "endUserTagsentity.tagName",
    // },
    {
      title: "Action",
      dataIndex: "",
      key: "x",
      render: (text, record) => (
        <span>
          {record.instructionId ? (
            <span className="gx-link"></span>
          ) : (
            menuWorkInProgressLabelList.length > 0 &&
            menuWorkInProgressLabelList.includes(
              workInProgressMenuConstants.finish,
            ) && (
              <span
                className="gx-link"
                onClick={() => props.history.push(`plan/${record.coilNumber}`)}
              >
                Finish
              </span>
            )
          )}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const menus = localStorage.getItem("Menus")
      ? JSON.parse(localStorage.getItem("Menus"))
      : [];
    if (menus.length > 0) {
      const menuLabels = menus.filter(
        (menu) => menu.menuKey === sidebarMenuItems.workInProgress,
      );
      let menuWorkInProgressLabels = [];
      if (menuLabels.length > 0) {
        menuWorkInProgressLabels = menuLabels[0]?.permission
          ? menuLabels[0]?.permission?.split(",")
          : [];
      }
      setMenuWorkInProgressLabelList(menuWorkInProgressLabels);
    }
  }, []);

  useEffect(() => {
    if (totalItems) {
      setTotalItems(totalItems);
    }
  }, [totalItems]);

  useEffect(() => {
    if (searchValue && searchValue.length < 3) return;
    const timer = setTimeout(
      () => {
        setPageNo(1);
        props.fetchWIPInwardList(
          1,
          15,
          searchValue,
          selectedParty,
          sortedInfo.columnKey,
          sortedInfo.order,
        );
      },
      searchValue ? 500 : 0,
    );
    return () => clearTimeout(timer);
  }, [searchValue]);

  const handleChange = (pagination, filters, sorter) => {
    setPageNo(pagination.current || 1);
    setSortedInfo(sorter);
    setFilteredInfo(filters);
    console.log(filters);
    props.fetchWIPInwardList(
      pagination.current || 1,
      pagination.pageSize,
      searchValue,
      selectedParty,
      sorter.columnKey,
      sorter.order === "descend" ? "desc" : "asc",
    );
  };

  const handleRow = (record) => {};
  const handleCustomerChange = (value) => {
    if (value) {
      setSelectedParty(value);
      props.fetchWIPInwardList(
        pageNo,
        15,
        searchValue,
        value,
        sortedInfo.columnKey,
        sortedInfo.order === "descend" ? "desc" : "asc",
      );
    }
  };

  const clearFilters = () => {
    setSearchValue("");
    setSelectedParty(null);
    props.fetchWIPInwardList(pageNo || 1, 15);
  };

  return (
    <div>
      <h1>
        <IntlMessages id="sidebar.company.workinprogress" />
      </h1>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div
            className="table-operations gx-col"
            style={{ paddingLeft: "0", display: "flex" }}
          >
            <Select
              showSearch
              style={{ width: 200 }}
              placeholder="Select a customer"
              optionFilterProp="children"
              onChange={handleCustomerChange}
              filterOption={(input, option) =>
                option.props.children
                  .toLowerCase()
                  .indexOf(input.toLowerCase()) >= 0
              }
            >
              {props.party.partyList.length > 0 &&
                props.party.partyList.map((party) => (
                  <Option value={party.nPartyId}>{party.partyName}</Option>
                ))}
            </Select>
            <Button
              style={{ marginBottom: 0, marginLeft: "20px" }}
              onClick={clearFilters}
            >
              Clear All filters
            </Button>
          </div>
          <div
            style={{ width: "50%", "margin-bottom": "10px" }}
            className="gx-flex-row gx-flex-1 wip-search"
          >
            <SearchBox
              styleName="gx-flex-1"
              placeholder="Search for coil number or party name..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>
        </div>
        <Table
          loading={props.inward.wipLoading}
          key={props.inward?.wipList[0]?.inwardEntryId || pageNo}
          dataSource={props.inward?.wipList}
          rowSelection={false}
          className="gx-table-responsive"
          columns={columns}
          onChange={handleChange}
          onRow={(record, index) => {
            return {
              onClick: (record) => {
                handleRow(record);
              },
            };
          }}
          pagination={{
            pageSize: 15,
            current: pageNo,
            total: totalPageItems,
          }}
        />
      </Card>
    </div>
  );
}

const mapStateToProps = (state) => ({
  inward: state.inward,
  party: state.party,
});

export default connect(mapStateToProps, {
  fetchWIPInwardList,
})(List);
