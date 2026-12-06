import pytest

from src.api.contextual_reasoning.contracts import ProviderInvalidOutputError
from src.api.contextual_reasoning.provider import OpenAIContextualReasoningProvider


@pytest.mark.parametrize('body, code', [
    ({'status': 'incomplete', 'incomplete_details': {'reason': 'max_output_tokens'}, 'output': [{'content': [{'text': '{"ok":true}'}]}]}, 'provider_response_incomplete_max_output_tokens'),
    ({'status': 'incomplete'}, 'provider_response_incomplete'),
    ({'status': 'failed'}, 'provider_response_not_completed'),
    ({'status': 'completed', 'output': [{'content': [{'text': '{'}]}]}, 'provider_output_not_json'),
])
def test_invalid_response_status_or_json(body, code):
    provider = object.__new__(OpenAIContextualReasoningProvider)
    with pytest.raises(ProviderInvalidOutputError, match=code):
        provider._extract_structured_output(body)


@pytest.mark.parametrize('status', ['completed', None])
def test_completed_and_legacy_missing_status_are_accepted(status):
    provider = object.__new__(OpenAIContextualReasoningProvider)
    body = {'output': [{'content': [{'text': '{"ok":true}'}]}]}
    if status is not None:
        body['status'] = status
    assert provider._extract_structured_output(body) == {'ok': True}
