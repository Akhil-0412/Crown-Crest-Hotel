"""Offline tests: MCP tools run in-process; the email provider is mocked."""
import re
from unittest.mock import patch

import pytest
from fastmcp import Client

from src.mcp_server import mcp


async def call(name, args):
    async with Client(mcp) as client:
        result = await client.call_tool(name, args, raise_on_error=False)
        return result.content[0].text


async def test_tools_are_registered():
    async with Client(mcp) as client:
        names = {t.name for t in await client.list_tools()}
    assert {"check_availability", "create_booking", "send_invoice"} <= names


async def test_availability_unknown_branch():
    assert "ERROR:" in await call("check_availability", {"branch": "Bristol", "arrival_date": "2026-07-10"})


async def test_booking_roundtrip_and_sold_out():
    args = {"guest_full_name": "Test Guest", "branch": "London", "room_type": "executive_suite",
            "arrival_date": "2026-07-11", "nights": 1}
    first = await call("create_booking", args)
    assert "LOCKED" in first
    ref = re.search(r"Reference\s*:\s*(\S+)", first).group(1)
    assert "Test Guest" in await call("lookup_booking", {"reference": ref})
    # capacity is 1, so a second identical booking must be refused
    assert "sold out" in (await call("create_booking", args)).lower()


async def test_invoice_sends_email_via_mocked_provider():
    booking = await call("create_booking", {"guest_full_name": "Mail Guest", "branch": "London",
                         "room_type": "standard_twin", "arrival_date": "2026-08-01", "nights": 2})
    ref = re.search(r"Reference\s*:\s*(\S+)", booking).group(1)
    with patch("src.mcp_server._send_email_resend", return_value=True) as send:
        out = await call("send_invoice", {"booking_id": ref, "email_address": "guest@example.com"})
    assert "SUCCESS" in out
    send.assert_called_once()
